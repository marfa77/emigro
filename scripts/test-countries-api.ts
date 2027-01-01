import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { handleMarks, type MarksRepo } from "../lib/countries/server";
import { newTrackerUserText, tellOwner, type NewUser } from "../lib/countries/new-user";
import { applyChanges, dropSent, parseChanges } from "../lib/countries/sync";
import type { Marks } from "../lib/countries/marks";
import { signBotEntry } from "../lib/telegram/site-session";

const TOKEN = "1:test";
for (const name of ["EMIGRO_EBOT_TOKEN", "EMIGRO_CHAT_BOT_TOKEN"]) process.env[name] = TOKEN;

function initData(id: number, ageSeconds = 0, token = TOKEN): string {
  const params = new URLSearchParams({ auth_date: String(Math.floor(Date.now() / 1000) - ageSeconds), user: JSON.stringify({ id, first_name: "Ann" }) });
  const check = [...params].sort(([a], [b]) => a.localeCompare(b)).map(([k, v]) => `${k}=${v}`).join("\n");
  const secret = createHmac("sha256", "WebAppData").update(token).digest();
  params.set("hash", createHmac("sha256", secret).update(check).digest("hex"));
  return params.toString();
}

const store = new Map<number, Marks>();
let broken = false;
const newcomers: NewUser[] = [];
const repo: MarksRepo = {
  async load(id) {
    if (broken) throw new Error("db down: secret detail");
    return { ...store.get(id) };
  },
  async apply(id, changes) {
    store.set(id, applyChanges(store.get(id) ?? {}, changes));
  },
  async merge(id, marks) {
    store.set(id, { ...marks, ...store.get(id) });
  },
  async wipe(id) {
    store.delete(id);
  },
};

const call = async (method: string, headers: Record<string, string>, body?: unknown) => {
  const res = await handleMarks(
    new Request("https://x.test/api", { method, headers, body: body === undefined ? undefined : typeof body === "string" ? body : JSON.stringify(body) }),
    repo,
    (user) => newcomers.push(user)
  );
  return { status: res.status, cache: res.headers.get("cache-control"), json: (await res.json()) as { marks?: Marks; error?: string } };
};
const as = (id: number) => ({ "x-telegram-init-data": initData(id) });

async function main() {
  // The owner's message: who, never where
  assert.equal(newTrackerUserText({ id: 7, first_name: "Ann", username: "ann" }), "🗺 Новый человек в «Моих странах»: Ann\nhttps://t.me/ann");
  Object.assign(process.env, { EMIGRO_NEWS_BOT_TOKEN: "2:test", TELEGRAM_PRIVATE_CHAT_ID: "1" });
  const realFetch = globalThis.fetch;
  const sentTo: string[] = [];
  globalThis.fetch = async (_url, init) => {
    sentTo.push(JSON.parse(String(init?.body)).chat_id);
    return Response.json({ ok: true });
  };
  for (const id of [1, 7, 7]) await tellOwner({ id, first_name: "Ann" });
  globalThis.fetch = realFetch;
  assert.deepEqual(sentTo, ["1"], "one message per person, none about the owner");

  // Pure sync rules
  assert.deepEqual(applyChanges({ PT: "been", ES: "been" }, { ES: null, FR: "want" }), { PT: "been", FR: "want" });
  assert.deepEqual(parseChanges({ PT: "been", ES: null }), { PT: "been", ES: null });
  for (const bad of [{ ZZ: "been" }, { PT: "x" }, null, [], "PT", JSON.parse('{"__proto__":"been"}')]) assert.equal(parseChanges(bad), null);
  // Edited again while the first edit was on its way: the newer one stays queued.
  assert.deepEqual(dropSent({ PT: "lived", ES: null }, { PT: "been", ES: null }), { PT: "lived" });

  // Identity
  assert.equal((await call("GET", {})).status, 401);
  assert.equal((await call("GET", { "x-telegram-init-data": initData(7, 0, "2:other") })).status, 401);
  assert.equal((await call("GET", { "x-telegram-init-data": initData(7).replace("%3A7", "%3A8") })).status, 401);
  assert.equal((await call("GET", { "x-telegram-init-data": initData(7, 25 * 3600) })).status, 401);
  assert.equal((await call("GET", { "x-emigro-bot-entry": `${signBotEntry({ id: 7 })}x` })).status, 401);
  assert.equal((await call("GET", { "x-emigro-bot-entry": signBotEntry({ id: 7 })! })).status, 200);
  assert.equal((await call("GET", { ...as(7), "x-emigro-bot-entry": signBotEntry({ id: 8 })! })).status, 200);
  assert.equal((await call("GET", { "x-emigro-bot-entry": signBotEntry({ id: 8 })! })).status, 200);

  // Edits land only in the caller's map, whatever id the body claims
  const saved = await call("POST", as(7), { changes: { PT: "lived" }, id: 8, tg_user_id: 8 });
  assert.deepEqual([saved.status, saved.json.marks], [200, { PT: "lived" }]);
  assert.match(saved.cache ?? "", /no-store/);
  assert.equal(store.has(8), false);
  assert.deepEqual((await call("GET", as(8))).json.marks, {});

  // The first mark announces the person once; opening the app or adding more does not
  assert.deepEqual(newcomers.map((u) => [u.id, u.first_name]), [[7, "Ann"]]);
  await call("POST", as(7), { changes: { PT: "lived" } });
  assert.equal(newcomers.length, 1);

  // Marks made before sign-in never override the account
  const merged = await call("POST", as(7), { changes: {}, merge: { PT: "been", ES: "been" } });
  assert.deepEqual(merged.json.marks, { PT: "lived", ES: "been" });

  // Bad input changes nothing
  for (const body of [{ changes: { ZZ: "been" } }, { changes: { FR: "been" }, merge: { FR: "x" } }, { merge: { FR: null } }, "{", "null", {}])
    assert.equal((await call("POST", as(7), body)).status, 400, JSON.stringify(body));
  assert.deepEqual(store.get(7), { PT: "lived", ES: "been" });

  // Delete
  store.set(9, { IT: "been" });
  assert.deepEqual((await call("DELETE", as(7))).json.marks, {});
  assert.deepEqual([...store.keys()], [9]);
  assert.equal((await call("DELETE", {})).status, 401);

  // A database failure is a plain 503 without internals
  broken = true;
  const warn = console.warn;
  console.warn = () => undefined;
  const down = await call("GET", as(7));
  console.warn = warn;
  assert.equal(down.status, 503);
  assert.doesNotMatch(JSON.stringify(down.json), /secret/);

  console.log("countries api: ok");
}
main().catch((err) => {
  console.error(err);
  process.exit(1);
});
