import { createAdminClient } from "@/lib/admin/supabase";
import { countriesStart } from "@/lib/countries/bot";
import { supabaseShareRepo } from "@/lib/countries/share";
import { parseCalendarLang, type CalendarLang } from "@/lib/events/calendar-locale";
import { eventInviteText } from "@/lib/events/event-invite";
import { getPortugalEvent } from "@/lib/events/portugal-calendar";
import { publicSiteUrl } from "@/lib/site-url";
import { portugalCalendarUrl } from "@/lib/satellite/paths";
import { ebotCall } from "@/lib/telegram/ebot";
import {
  BTN_CALENDAR,
  calendarHint,
  calendarLang,
  countriesUi,
  MENU_COUNTRIES,
  welcomeText,
  type CountriesUi,
} from "@/lib/telegram/ebot-ui";
import { signBotEntry, type SiteUser } from "@/lib/telegram/site-session";

const ASK = `Choose a language for the calendar.
Выберите язык календаря.
Escolha a língua do calendário.`;

type Person = { id?: number; first_name?: string; username?: string; language_code?: string };

type Update = {
  message?: { chat?: { id?: number; type?: string }; text?: string; from?: Person; language_code?: string };
  callback_query?: { id?: string; data?: string; from?: Person; message?: { chat?: { id?: number; type?: string } } };
};

function asUser(id: number, from?: Person): SiteUser {
  return { id, first_name: from?.first_name, username: from?.username };
}

function tgLanguage(message?: { from?: Person; language_code?: string }): string | undefined {
  return message?.from?.language_code || message?.language_code;
}

/** Per-chat signed entry when initData is slow; initData wins on the API when present. */
function countriesWebApp(ui: CountriesUi, user: SiteUser): string {
  const auth = signBotEntry(user);
  const base = `${publicSiteUrl()}/${ui}/countries`;
  return auth ? `${base}?auth=${encodeURIComponent(auth)}` : base;
}

function calendarUrl(lang: CalendarLang, user: SiteUser): string {
  const auth = signBotEntry(user);
  const base = `${portugalCalendarUrl()}?app=1&lang=${lang}`;
  return auth ? `${base}&auth=${encodeURIComponent(auth)}` : base;
}

/** Mini-app menu button opens the countries map (locale only; initData identifies the user). */
async function pinCountriesMenu(chatId: number, ui: CountriesUi, user: SiteUser): Promise<void> {
  await call("setChatMenuButton", {
    chat_id: chatId,
    menu_button: { type: "web_app", text: MENU_COUNTRIES[ui], web_app: { url: countriesWebApp(ui, user) } },
  });
}

function startInline(user: SiteUser, ui: CountriesUi, calLang: CalendarLang) {
  return {
    inline_keyboard: [
      [
        { text: MENU_COUNTRIES[ui], web_app: { url: countriesWebApp(ui, user) } },
        { text: BTN_CALENDAR[ui], web_app: { url: calendarUrl(calLang === "orig" ? "en" : calLang, user) } },
      ],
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

async function uiFor(userId: number, from?: Person, message?: { language_code?: string }): Promise<{ ui: CountriesUi; cal: CalendarLang }> {
  const saved = await savedLang(userId);
  const ui = countriesUi(saved, tgLanguage({ from, language_code: message?.language_code }));
  return { ui, cal: calendarLang(saved, ui) };
}

/** Main menu: countries first, calendar second. Resets a stale per-chat menu button. */
async function sendHome(
  chatId: number,
  user: SiteUser,
  ui: CountriesUi,
  cal: CalendarLang,
  text = welcomeText(ui)
): Promise<void> {
  await call("sendMessage", {
    chat_id: chatId,
    text,
    reply_markup: startInline(user, ui, cal),
  });
  await pinCountriesMenu(chatId, ui, user);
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
  const { ui } = await uiFor(userId, from);
  await pinCountriesMenu(chatId, ui, user);
  return true;
}

async function sendCountries(chatId: number, text: string, from?: Person): Promise<boolean> {
  const answer = await countriesStart(text, supabaseShareRepo());
  if (!answer) return false;
  const userId = from?.id ?? chatId;
  const reply_markup = { inline_keyboard: [[answer.button]] };
  if (answer.photo && (await call("sendPhoto", { chat_id: chatId, photo: answer.photo, caption: answer.text, reply_markup }))) {
    const user = asUser(userId, from);
    const { ui } = await uiFor(userId, from);
    await pinCountriesMenu(chatId, ui, user);
    return true;
  }
  await call("sendMessage", { chat_id: chatId, text: answer.text, reply_markup });
  const user = asUser(userId, from);
  const { ui } = await uiFor(userId, from);
  await pinCountriesMenu(chatId, ui, user);
  return true;
}

function commandBody(text: string): string {
  return text.trim().split(/\s+/)[0]!.replace(/@\w+$/, "").toLowerCase();
}

export async function handleEbotUpdate(update: Update): Promise<void> {
  const callback = update.callback_query;
  if (callback?.id) {
    const chatId = callback.message?.chat?.id;
    const userId = callback.from?.id;
    await call("answerCallbackQuery", { callback_query_id: callback.id });
    if (!chatId || !userId || callback.message?.chat?.type !== "private") return;
    const picked = parseCalendarLang(callback.data?.replace(/^cl:/, ""));
    if (!picked) {
      if (!callback.data?.startsWith("cc:")) return;
    } else {
      await rememberLang(userId, picked);
    }
    const user = asUser(userId, callback.from);
    const { ui, cal } = await uiFor(userId, callback.from);
    await sendHome(chatId, user, ui, cal);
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
  const { ui, cal } = await uiFor(userId, message.from, message);

  if (cmd === "/countries" || cmd === "/countries@emigro_ebot") {
    await sendHome(chatId, user, ui, cal);
    return;
  }

  if (cmd === "/calendar" || cmd === "/calendar@emigro_ebot") {
    await sendHome(chatId, user, ui, cal, calendarHint(ui));
    return;
  }

  const plainStart = /^\/start(?:@\w+)?(?:\s*)$/i.test(text);
  const languageCmd = cmd === "/language" || /^\/language@/i.test(text);

  if (languageCmd && !plainStart) {
    await call("sendMessage", { chat_id: chatId, text: ASK, reply_markup: PICKER });
    await pinCountriesMenu(chatId, ui, user);
    return;
  }

  if (plainStart) {
    await sendHome(chatId, user, ui, cal);
    return;
  }

  await pinCountriesMenu(chatId, ui, user);
}