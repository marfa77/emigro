import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { handleMarks, type MarksRepo } from "../lib/countries/server";
import { signBotEntry } from "../lib/telegram/site-session";

const TOKEN = "1:test";
process.env.EMIGRO_EBOT_TOKEN = TOKEN;
process.env.EMIGRO_CHAT_BOT_TOKEN = TOKEN;

function initData(id: number): string {
  const params = new URLSearchParams({ auth_date: String(Math.floor(Date.now() / 1000)), user: JSON.stringify({ id, first_name: "Live" }) });
  const check = [...params].sort(([a], [b]) => a.localeCompare(b)).map(([k, v]) => `${k}=${v}`).join("\n");
  const secret = createHmac("sha256", "WebAppData").update(TOKEN).digest();
  params.set("hash", createHmac("sha256", secret).update(check).digest("hex"));
  return params.toString();
}

const store = new Map<number, Record<string, string>>();
const repo: MarksRepo = {
  async load(id) {
    return { ...(store.get(id) ?? {}) };
  },
  async apply(id, changes) {
    const marks = { ...store.get(id) };
    for (const [code, status] of Object.entries(changes)) {
      if (status) marks[code] = status;
      else delete marks[code];
    }
    store.set(id, marks);
  },
  async merge(id, marks) {
    store.set(id, { ...marks, ...store.get(id) });
  },
  async wipe(id) {
    store.delete(id);
  },
};

async function marksFor(headers: Record<string, string>) {
  store.set(7, { PT: "been" });
  store.set(8, { JP: "been" });
  const res = await handleMarks(new Request("https://x.test", { method: "GET", headers }), repo);
  return { status: res.status, marks: ((await res.json()) as { marks?: Record<string, string> }).marks };
}

async function main() {
  const live = initData(7);
  const stale = signBotEntry({ id: 8 })!;

  const menu = await marksFor({ "x-telegram-init-data": live, "x-emigro-bot-entry": stale });
  assert.equal(menu.status, 200);
  assert.deepEqual(menu.marks, { PT: "been" }, "initData wins over stale ?auth= on menu launch");

  const entryOnly = await marksFor({ "x-emigro-bot-entry": signBotEntry({ id: 7 })! });
  assert.equal(entryOnly.status, 200);
  assert.deepEqual(entryOnly.marks, { PT: "been" }, "signed bot-entry alone");

  assert.equal((await marksFor({})).status, 401);
  console.log("countries launch auth: ok");
}
main().catch((err) => {
  console.error(err);
  process.exit(1);
});