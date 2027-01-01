import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { handleMarks, type MarksRepo } from "../lib/countries/server";
import { signBotEntry } from "../lib/telegram/site-session";
import { diagnoseWebAppAuth, openWebAppSession } from "../lib/telegram/webapp-auth";

const EBOT = "100:ebot";
const CHAT = "200:chat";

function initData(id: number, token: string): string {
  const params = new URLSearchParams({
    auth_date: String(Math.floor(Date.now() / 1000)),
    user: JSON.stringify({ id, first_name: "P", language_code: "en" }),
    chat_type: "private",
  });
  const check = [...params].sort(([a], [b]) => a.localeCompare(b)).map(([k, v]) => `${k}=${v}`).join("\n");
  const secret = createHmac("sha256", "WebAppData").update(token).digest();
  params.set("hash", createHmac("sha256", secret).update(check).digest("hex"));
  return params.toString();
}

const repo: MarksRepo = {
  async load(id) {
    return id === 9 ? { US: "been" } : {};
  },
  async apply() {},
  async merge() {},
  async wipe() {},
};

async function main() {
  const liveEbot = initData(9, EBOT);
  const liveChat = initData(9, CHAT);
  const wrongView = initData(9, EBOT);

  process.env.EMIGRO_EBOT_TOKEN = EBOT;
  delete process.env.EMIGRO_CHAT_BOT_TOKEN;
  assert.equal(openWebAppSession(liveEbot)?.user.id, 9);
  assert.equal(openWebAppSession(liveChat), null);
  let diag = diagnoseWebAppAuth(liveChat);
  assert.equal(diag.result, "bad_hash");
  assert.equal(diag.tokenSlots, 1);

  process.env.EMIGRO_CHAT_BOT_TOKEN = CHAT;
  assert.equal(openWebAppSession(liveChat)?.user.id, 9);
  assert.equal(diagnoseWebAppAuth(liveChat).result, "ok");
  assert.equal(diagnoseWebAppAuth(liveChat).matchedTokenSlot, 1);

  process.env.EMIGRO_CHAT_BOT_TOKEN = CHAT;
  process.env.EMIGRO_EBOT_TOKEN = EBOT;
  const staleEntry = signBotEntry({ id: 9 })!;
  const res = await handleMarks(
    new Request("https://x.test", {
      method: "GET",
      headers: { "x-telegram-init-data": wrongView.replace("hash=", "hash=x"), "x-emigro-bot-entry": staleEntry },
    }),
    repo
  );
  assert.equal(res.status, 200, "invalid initData with valid bot-entry still loads marks");
  assert.deepEqual(((await res.json()) as { marks: unknown }).marks, { US: "been" });

  const onlyBad = await handleMarks(
    new Request("https://x.test", { method: "GET", headers: { "x-telegram-init-data": "user=%7B%22id%22%3A9%7D&auth_date=1&hash=dead" } }),
    repo
  );
  assert.equal(onlyBad.status, 401);

  console.log("webapp auth: ok");
}
main().catch((e) => {
  console.error(e);
  process.exit(1);
});