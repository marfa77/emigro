import { createAdminClient } from "@/lib/admin/supabase";
import { parseCalendarCity, parseCalendarLang, type CalendarCity, type CalendarLang } from "@/lib/events/calendar-locale";
import { eventInviteText } from "@/lib/events/event-invite";
import { getPortugalEvent } from "@/lib/events/portugal-calendar";
import { PORTUGAL_HUB_HOST } from "@/lib/satellite/portugal";
import { ebotToken } from "@/lib/telegram/ebot";
import { signBotEntry, type SiteUser } from "@/lib/telegram/site-session";

const ASK = `Choose a language for the calendar.
Выберите язык календаря.
Escolha a língua do calendário.`;

const CITY_ASK: Record<CalendarLang, string> = {
  orig: "Which city should the calendar show?",
  en: "Which city should the calendar show?",
  ru: "Какой город показывать в календаре?",
  pt: "Que cidade mostrar no calendário?",
};

function cityName(lang: CalendarLang, city: CalendarCity): string {
  if (city === "porto") return lang === "ru" ? "Порту" : "Porto";
  if (lang === "ru") return "Лиссабон";
  if (lang === "pt") return "Lisboa";
  return "Lisbon";
}

function doneText(lang: CalendarLang, city: CalendarCity): string {
  const name = cityName(lang, city);
  if (lang === "ru") return `Календарь ${name}. Откройте его кнопкой внизу.`;
  if (lang === "pt") return `Calendário de ${name}. Abra-o pelo botão em baixo.`;
  return `The ${name} calendar is ready. Open it with the button below.`;
}

const BUTTON: Record<CalendarLang, string> = {
  orig: "Calendar",
  en: "Calendar",
  ru: "Календарь",
  pt: "Calendário",
};

type Person = { id?: number; first_name?: string; username?: string };

type Update = {
  message?: { chat?: { id?: number; type?: string }; text?: string; from?: Person };
  callback_query?: { id?: string; data?: string; from?: Person; message?: { chat?: { id?: number; type?: string } } };
};

function asUser(id: number, from?: Person): SiteUser {
  return { id, first_name: from?.first_name, username: from?.username };
}

function calendarUrl(lang: CalendarLang, city: CalendarCity, user: SiteUser): string {
  const auth = signBotEntry(user);
  const base = `https://${PORTUGAL_HUB_HOST}/calendar/${city}?app=1&lang=${lang}`;
  return auth ? `${base}&auth=${encodeURIComponent(auth)}` : base;
}

function keyboard(lang: CalendarLang, url: string) {
  return {
    keyboard: [[{ text: BUTTON[lang], web_app: { url } }]],
    resize_keyboard: true,
    is_persistent: true,
  };
}

/** Menu button and the reply key both carry the signed user. Keyboard launches have no initData. */
async function attachCalendar(chatId: number, lang: CalendarLang, city: CalendarCity, user: SiteUser): Promise<ReturnType<typeof keyboard>> {
  const url = calendarUrl(lang, city, user);
  await call("setChatMenuButton", {
    chat_id: chatId,
    menu_button: { type: "web_app", text: BUTTON[lang], web_app: { url } },
  });
  return keyboard(lang, url);
}

function cityPicker(lang: CalendarLang) {
  return {
    inline_keyboard: [[
      { text: cityName(lang, "porto"), callback_data: "cc:porto" },
      { text: cityName(lang, "lisboa"), callback_data: "cc:lisboa" },
    ]],
  };
}

const PICKER = {
  inline_keyboard: [
    [
      { text: "Original", callback_data: "cl:orig" },
      { text: "English", callback_data: "cl:en" },
    ],
    [
      { text: "Русский", callback_data: "cl:ru" },
      { text: "Português", callback_data: "cl:pt" },
    ],
  ],
};

async function call(method: string, body: Record<string, unknown>): Promise<void> {
  const token = ebotToken();
  if (!token) return;
  await fetch(`https://api.telegram.org/bot${token}/${method}`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  }).catch(() => undefined);
}

async function rememberLang(userId: number, lang: CalendarLang): Promise<void> {
  await createAdminClient()
    .from("calendar_user_lang")
    .upsert({ tg_user_id: userId, lang, updated_at: new Date().toISOString() }, { onConflict: "tg_user_id" });
}

async function rememberCity(userId: number, city: CalendarCity): Promise<CalendarLang> {
  const db = createAdminClient();
  const { data } = await db.from("calendar_user_lang").select("lang").eq("tg_user_id", userId).maybeSingle();
  const lang = parseCalendarLang(data?.lang) || "ru";
  await db.from("calendar_user_lang").upsert(
    { tg_user_id: userId, lang, city, updated_at: new Date().toISOString() },
    { onConflict: "tg_user_id" }
  );
  return lang;
}

async function savedChoice(userId: number): Promise<{ lang: CalendarLang | null; city: CalendarCity | null }> {
  const { data } = await createAdminClient().from("calendar_user_lang").select("lang,city").eq("tg_user_id", userId).maybeSingle();
  return { lang: parseCalendarLang(data?.lang), city: parseCalendarCity(data?.city) };
}

function inviteSlug(text: string): string | null {
  const match = text.trim().match(/^\/start(?:@\w+)?(?:\s+(\S+))?/i);
  const payload = match?.[1] || "";
  if (!/^[a-z0-9-]{8,64}$/.test(payload) || !payload.includes("-")) return null;
  return payload;
}

function eventInviteUrl(slug: string, user: SiteUser): string {
  const base = `https://${PORTUGAL_HUB_HOST}/calendar/${slug}?app=1`;
  const auth = signBotEntry(user);
  return auth ? `${base}&auth=${encodeURIComponent(auth)}` : base;
}

/** A friend opened the invite link. Show the event inside the bot, not the website. */
async function sendEventInvite(chatId: number, text: string, from?: Person): Promise<boolean> {
  const slug = inviteSlug(text);
  if (!slug) return false;
  const event = await getPortugalEvent(slug);
  if (!event) return false;
  const userId = from?.id ?? chatId;
  const webAppUrl = eventInviteUrl(event.slug, asUser(userId, from));
  await call("sendMessage", {
    chat_id: chatId,
    text: eventInviteText(event),
    reply_markup: {
      inline_keyboard: [[{ text: "Открыть", web_app: { url: webAppUrl } }]],
    },
  });
  return true;
}

/** /start in @emigro_ebot asks for a language, then a city, then opens only that city. */
export async function handleEbotUpdate(update: Update): Promise<void> {
  const callback = update.callback_query;
  if (callback?.id) {
    const chatId = callback.message?.chat?.id;
    const userId = callback.from?.id;
    await call("answerCallbackQuery", { callback_query_id: callback.id });
    if (!chatId || !userId || callback.message?.chat?.type !== "private") return;
    const city = parseCalendarCity(callback.data?.replace(/^cc:/, ""));
    if (city) {
      const lang = await rememberCity(userId, city);
      const markup = await attachCalendar(chatId, lang, city, asUser(userId, callback.from));
      await call("sendMessage", { chat_id: chatId, text: doneText(lang, city), reply_markup: markup });
      return;
    }
    const lang = parseCalendarLang(callback.data?.replace(/^cl:/, ""));
    if (!lang) return;
    await rememberLang(userId, lang);
    await call("sendMessage", { chat_id: chatId, text: CITY_ASK[lang], reply_markup: cityPicker(lang) });
    return;
  }

  const message = update.message;
  const chatId = message?.chat?.id;
  if (!chatId || message?.chat?.type !== "private" || !message.text) return;
  const invited = await sendEventInvite(chatId, message.text, message.from);
  if (invited) return;
  const restart = /^\/language(?:@\w+)?(?:\s|$)/i.test(message.text.trim());
  if (!restart) {
    const saved = await savedChoice(chatId);
    if (saved.lang && saved.city) {
      const markup = await attachCalendar(chatId, saved.lang, saved.city, asUser(chatId, message.from));
      await call("sendMessage", { chat_id: chatId, text: doneText(saved.lang, saved.city), reply_markup: markup });
      return;
    }
    if (saved.lang) {
      await call("sendMessage", { chat_id: chatId, text: CITY_ASK[saved.lang], reply_markup: cityPicker(saved.lang) });
      return;
    }
  }
  await call("sendMessage", { chat_id: chatId, text: ASK, reply_markup: PICKER });
}
