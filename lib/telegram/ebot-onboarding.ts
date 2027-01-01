import { createAdminClient } from "@/lib/admin/supabase";
import { countriesStart } from "@/lib/countries/bot";
import { supabaseShareRepo } from "@/lib/countries/share";
import { parseCalendarLang, type CalendarLang } from "@/lib/events/calendar-locale";
import { eventInviteText } from "@/lib/events/event-invite";
import { getPortugalEvent } from "@/lib/events/portugal-calendar";
import { publicSiteUrl } from "@/lib/site-url";
import { portugalCalendarUrl } from "@/lib/satellite/paths";
import { ebotCall } from "@/lib/telegram/ebot";
import { signBotEntry, type SiteUser } from "@/lib/telegram/site-session";

const WELCOME = `Emigro: карта стран и календарь Порту.
Countries map & Porto calendar — pick a button below.`;

const ASK = `Choose a language for the calendar.
Выберите язык календаря.
Escolha a língua do calendário.`;

const MENU_COUNTRIES_RU = "🌍 Мои страны";
const MENU_COUNTRIES_EN = "🌍 My countries";
const BTN_CALENDAR_RU = "📅 Календарь";
const BTN_CALENDAR_EN = "📅 Calendar";

type Person = { id?: number; first_name?: string; username?: string };

type Update = {
  message?: { chat?: { id?: number; type?: string }; text?: string; from?: Person };
  callback_query?: { id?: string; data?: string; from?: Person; message?: { chat?: { id?: number; type?: string } } };
};

function asUser(id: number, from?: Person): SiteUser {
  return { id, first_name: from?.first_name, username: from?.username };
}

function calendarUrl(lang: CalendarLang, user: SiteUser): string {
  const auth = signBotEntry(user);
  const base = `${portugalCalendarUrl()}?app=1&lang=${lang}`;
  return auth ? `${base}&auth=${encodeURIComponent(auth)}` : base;
}

function countriesUrl(user: SiteUser, lang: "ru" | "en"): string {
  const auth = signBotEntry(user);
  const base = `${publicSiteUrl()}/${lang}/countries`;
  return auth ? `${base}?auth=${encodeURIComponent(auth)}` : base;
}

/** Mini-app menu button always opens the countries map (signed per person). */
async function pinCountriesMenu(chatId: number, user: SiteUser, label = MENU_COUNTRIES_RU): Promise<void> {
  await call("setChatMenuButton", {
    chat_id: chatId,
    menu_button: { type: "web_app", text: label, web_app: { url: countriesUrl(user, "ru") } },
  });
}

function startInline(user: SiteUser, calLang: CalendarLang) {
  const enUi = calLang === "en" || calLang === "orig";
  return {
    inline_keyboard: [
      [
        { text: enUi ? MENU_COUNTRIES_EN : MENU_COUNTRIES_RU, web_app: { url: countriesUrl(user, enUi ? "en" : "ru") } },
        { text: enUi ? BTN_CALENDAR_EN : BTN_CALENDAR_RU, web_app: { url: calendarUrl(calLang === "orig" ? "en" : calLang, user) } },
      ],
      ...(enUi
        ? []
        : [[{ text: MENU_COUNTRIES_EN, web_app: { url: countriesUrl(user, "en") } }]]),
    ],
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

async function call(method: string, body: Record<string, unknown>): Promise<boolean> {
  return (await ebotCall(method, body)).ok;
}

async function rememberLang(userId: number, lang: CalendarLang): Promise<void> {
  await createAdminClient()
    .from("calendar_user_lang")
    .upsert({ tg_user_id: userId, lang, updated_at: new Date().toISOString() }, { onConflict: "tg_user_id" });
}

async function savedLang(userId: number): Promise<CalendarLang | null> {
  const { data } = await createAdminClient().from("calendar_user_lang").select("lang").eq("tg_user_id", userId).maybeSingle();
  return parseCalendarLang(data?.lang);
}

async function calendarLangFor(userId: number): Promise<CalendarLang> {
  return (await savedLang(userId)) || "ru";
}

/** Main menu: countries first, calendar second. Resets a stale per-chat menu button. */
async function sendHome(chatId: number, user: SiteUser, text = WELCOME): Promise<void> {
  const lang = await calendarLangFor(user.id);
  await call("sendMessage", {
    chat_id: chatId,
    text,
    reply_markup: startInline(user, lang),
  });
  await pinCountriesMenu(chatId, user, lang === "en" || lang === "orig" ? MENU_COUNTRIES_EN : MENU_COUNTRIES_RU);
}

function inviteSlug(text: string): string | null {
  const match = text.trim().match(/^\/start(?:@\w+)?(?:\s+(\S+))?/i);
  const payload = match?.[1] || "";
  if (!/^[a-z0-9-]{8,64}$/.test(payload) || !payload.includes("-")) return null;
  return payload;
}

function eventInviteUrl(slug: string, user: SiteUser): string {
  const base = `${portugalCalendarUrl(slug)}?app=1`;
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
  const user = asUser(userId, from);
  await pinCountriesMenu(chatId, user);
  return true;
}

/** The countries tracker: /start map, or a friend's card. */
async function sendCountries(chatId: number, text: string, from?: Person): Promise<boolean> {
  const answer = await countriesStart(text, supabaseShareRepo());
  if (!answer) return false;
  const userId = from?.id ?? chatId;
  const reply_markup = { inline_keyboard: [[answer.button]] };
  if (answer.photo && (await call("sendPhoto", { chat_id: chatId, photo: answer.photo, caption: answer.text, reply_markup }))) {
    await pinCountriesMenu(chatId, asUser(userId, from));
    return true;
  }
  await call("sendMessage", { chat_id: chatId, text: answer.text, reply_markup });
  await pinCountriesMenu(chatId, asUser(userId, from));
  return true;
}

function commandBody(text: string): string {
  return text.trim().split(/\s+/)[0]!.replace(/@\w+$/, "").toLowerCase();
}

/** /start in @emigro_ebot — countries map by default, calendar on the same screen. */
export async function handleEbotUpdate(update: Update): Promise<void> {
  const callback = update.callback_query;
  if (callback?.id) {
    const chatId = callback.message?.chat?.id;
    const userId = callback.from?.id;
    await call("answerCallbackQuery", { callback_query_id: callback.id });
    if (!chatId || !userId || callback.message?.chat?.type !== "private") return;
    const picked = parseCalendarLang(callback.data?.replace(/^cl:/, ""));
    if (picked) await rememberLang(userId, picked);
    else if (!callback.data?.startsWith("cc:")) return;
    const lang = picked || (await savedLang(userId)) || "ru";
    const user = asUser(userId, callback.from);
    await sendHome(chatId, user, `Calendar language: ${lang}. Open the calendar from the button below.`);
    return;
  }

  const message = update.message;
  const chatId = message?.chat?.id;
  const userId = message?.from?.id ?? chatId;
  if (!chatId || !userId || message?.chat?.type !== "private" || !message.text) return;

  const text = message.text.trim();
  const cmd = commandBody(text);

  if (await sendCountries(chatId, text, message.from)) return;
  if (await sendEventInvite(chatId, text, message.from)) return;

  const user = asUser(userId, message.from);

  if (cmd === "/countries" || cmd === "/countries@emigro_ebot") {
    await sendHome(chatId, user);
    return;
  }

  if (cmd === "/calendar" || cmd === "/calendar@emigro_ebot") {
    const lang = await calendarLangFor(userId);
    if (!(await savedLang(userId))) {
      await call("sendMessage", { chat_id: chatId, text: ASK, reply_markup: PICKER });
      await pinCountriesMenu(chatId, user);
      return;
    }
    await sendHome(chatId, user, "Porto calendar — tap 📅 below.");
    return;
  }

  const plainStart = /^\/start(?:@\w+)?(?:\s*)$/i.test(text);
  const languageCmd = cmd === "/language" || /^\/language@/i.test(text);

  if (plainStart || languageCmd) {
    if (languageCmd && !plainStart) {
      await call("sendMessage", { chat_id: chatId, text: ASK, reply_markup: PICKER });
      await pinCountriesMenu(chatId, user);
      return;
    }
    await sendHome(chatId, user);
    return;
  }

  // Any other private message still fixes a calendar-only menu button left from an older build.
  await pinCountriesMenu(chatId, user);
}