import assert from "node:assert/strict";
import { createHmac, generateKeyPairSync, sign } from "node:crypto";
import { handleMarks, type MarksRepo } from "../lib/countries/server";
import { signBotEntry } from "../lib/telegram/site-session";
import {
  diagnoseWebAppAuth,
  openWebAppSession,
  readWebAppUserBySignature,
  thirdPartyDataCheckString,
  verifyWebAppEd25519Signature,
} from "../lib/telegram/webapp-auth";

const EBOT = "100:ebot";
const CHAT = "200:chat";
const EBOT_ID = 100;

function initDataHmac(id: number, token: string, extra?: Record<string, string>): string {
  const params = new URLSearchParams({
    auth_date: String(Math.floor(Date.now() / 1000)),
    user: JSON.stringify({ id, first_name: "P", language_code: "en" }),
    chat_type: "private",
    ...extra,
  });
  const check = [...params].sort(([a], [b]) => a.localeCompare(b)).map(([k, v]) => `${k}=${v}`).join("\n");
  const secret = createHmac("sha256", "WebAppData").update(token).digest();
  params.set("hash", createHmac("sha256", secret).update(check).digest("hex"));
  return params.toString();
}

function initDataSignature(id: number, botId: number, privateKey: ReturnType<typeof generateKeyPairSync>["privateKey"]): string {
  const params = new URLSearchParams({
    auth_date: String(Math.floor(Date.now() / 1000)),
    query_id: "AAEAAFakeQueryId",
    user: JSON.stringify({ id, first_name: "P", language_code: "en" }),
  });
  const body = [...params].sort(([a], [b]) => a.localeCompare(b)).map(([k, v]) => `${k}=${v}`).join("\n");
  const check = `${botId}:WebAppData\n${body}`;
  params.set("signature", sign(null, Buffer.from(check), privateKey).toString("base64url"));
  params.set("hash", "f".repeat(64));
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
  const liveEbot = initDataHmac(9, EBOT);
  const liveChat = initDataHmac(9, CHAT);
  const wrongView = initDataHmac(9, EBOT);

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

  const { publicKey, privateKey } = generateKeyPairSync("ed25519");
  const pubDer = publicKey.export({ format: "der", type: "spki" });
  process.env.TELEGRAM_WEBAPP_PUBKEY_HEX = pubDer.subarray(-32).toString("hex");
  const signed = initDataSignature(9, EBOT_ID, privateKey);
  const check = thirdPartyDataCheckString(EBOT_ID, signed);
  assert.ok(check);
  const sigField = new URLSearchParams(signed).get("signature")!;
  assert.equal(verifyWebAppEd25519Signature(check!, sigField), true);
  assert.equal(openWebAppSession(signed)?.user.id, 9);
  assert.equal(readWebAppUserBySignature(signed, EBOT_ID)?.id, 9);

  delete process.env.EMIGRO_EBOT_TOKEN;
  delete process.env.EMIGRO_CHAT_BOT_TOKEN;
  process.env.EMIGRO_WEBAPP_BOT_IDS = String(EBOT_ID);
  assert.equal(openWebAppSession(signed)?.user.id, 9, "signature path works without bot token env");

  process.env.EMIGRO_EBOT_TOKEN = EBOT;
  process.env.EMIGRO_CHAT_BOT_TOKEN = CHAT;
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

  const sigDiag = diagnoseWebAppAuth(signed);
  assert.equal(sigDiag.result, "ok");
  assert.equal(sigDiag.matchedBotId, EBOT_ID);
  assert.ok(sigDiag.signatureAttempts.some((a) => a.botId === EBOT_ID && a.ok));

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