import assert from "node:assert/strict";
import { handleEbotUpdate } from "../lib/telegram/ebot-onboarding";

process.env.EMIGRO_EBOT_TOKEN = "1:secret-token";
process.env.EMIGRO_CHAT_BOT_TOKEN = "1:secret-token";
process.env.NEXT_PUBLIC_SUPABASE_URL = "https://db.test";
process.env.SUPABASE_SERVICE_ROLE_KEY = "test";
process.env.EMIGRO_PUBLIC_SITE_URL = "https://www.emigro.online";

type Call = {
  method: string;
  body: {
    text?: string;
    reply_markup?: {
      keyboard?: { text: string }[][];
      inline_keyboard?: { text: string; web_app?: { url: string } }[][];
    };
    menu_button?: { text?: string; web_app?: { url: string } };
  };
};
const calls: Call[] = [];
const errors: string[] = [];
let drops = 0;
let refuse = false;

globalThis.fetch = async (input, init) => {
  const url = String(input instanceof Request ? input.url : input);
  if (!url.includes("api.telegram.org")) {
    if (url.includes("calendar_user_lang")) return Response.json({ data: null });
    if (url.includes("emigro_country")) return Response.json({ data: null });
    return Response.json([]);
  }
  assert.equal(init?.cache, "no-store");
  if (drops-- > 0) throw new TypeError("fetch failed for bot1:secret-token");
  calls.push({ method: url.split("/").pop()!, body: JSON.parse(String(init?.body)) });
  return refuse ? Response.json({ ok: false, description: "Bad Request: chat not found" }, { status: 400 }) : Response.json({ ok: true, result: true });
};
console.error = (...args: unknown[]) => errors.push(args.join(" "));

const send = async (text: string, language_code = "ru") => {
  calls.length = errors.length = 0;
  await handleEbotUpdate({
    message: { chat: { id: 7, type: "private" }, text, from: { id: 7, first_name: "Ann", language_code } },
  });
};

async function main() {
  await send("/start");
  assert.equal(calls[0]!.method, "sendMessage");
  assert.match(calls[0]!.body.text!, /карта стран/);
  assert.doesNotMatch(calls[0]!.body.text!, /Countries map/);
  const row = calls[0]!.body.reply_markup!.inline_keyboard![0]!;
  assert.equal(row[0]!.text, "🌍 Мои страны");
  assert.equal(row[1]!.text, "📅 Календарь");
  assert.equal(row[0]!.web_app!.url, "https://www.emigro.online/ru/countries");
  assert.doesNotMatch(row[0]!.web_app!.url, /auth=/);
  assert.equal(calls[1]!.method, "setChatMenuButton");
  assert.equal(calls[1]!.body.menu_button!.web_app!.url, "https://www.emigro.online/ru/countries");

  await send("/start", "en");
  assert.match(calls[0]!.body.text!, /countries map/);
  assert.equal(calls[0]!.body.reply_markup!.inline_keyboard![0]![0]!.web_app!.url, "https://www.emigro.online/en/countries");

  await send("/start map");
  assert.deepEqual(calls.map((c) => c.method), ["sendMessage", "setChatMenuButton"]);
  assert.equal(calls[0]!.body.reply_markup!.inline_keyboard![0]![0]!.text, "Сделать свою карту");

  drops = 1;
  await send("/start map");
  assert.equal(calls.length, 2, "retry after dropped connection");

  drops = 0;
  refuse = true;
  await send("/start map");
  assert.match(errors.join(), /sendMessage refused: 400 Bad Request: chat not found/);
  assert.doesNotMatch(errors.join(), /secret-token/);
  console.log("ebot: ok");
}
main().catch((err) => {
  console.log(err);
  process.exit(1);
});