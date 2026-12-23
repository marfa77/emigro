import { createAdminClient } from "@/lib/admin/supabase";
import { parseCalendarLang, type CalendarLang } from "@/lib/events/calendar-locale";
import { eventInviteText } from "@/lib/events/event-invite";
import { getPortugalEvent } from "@/lib/events/portugal-calendar";
import { portugalCalendarUrl } from "@/lib/satellite/paths";
import { ebotToken } from "@/lib/telegram/ebot";
import { signBotEntry, type SiteUser } from "@/lib/telegram/site-session";

const ASK = `Choose a language for the calendar.
Выберите язык календаря.
Escolha a língua do calendário.`;

const DONE: Record<CalendarLang, string> = {
  orig: "The Porto calendar is ready. Open it with the button below.",
  en: "The Porto calendar is ready. Open it with the button below.",
  ru: "Календарь Порту готов. Откройте его кнопкой внизу.",
  pt: "O calendário do Porto está pronto. Abra-o pelo botão em baixo.",
};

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

function calendarUrl(lang: CalendarLang, user: SiteUser): string {
  const auth = signBotEntry(user);
  const base = `${portugalCalendarUrl()}?app=1&lang=${lang}`;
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
async function attachCalendar(chatId: number, lang: CalendarLang, user: SiteUser): Promise<ReturnType<typeof keyboard>> {
  const url = calendarUrl(lang, user);
  await call("setChatMenuButton", {
    chat_id: chatId,
    menu_button: { type: "web_app", text: BUTTON[lang], web_app: { url } },
  });
  return keyboard(lang, url);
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

async function savedLang(userId: number): Promise<CalendarLang | null> {
  const { data } = await createAdminClient().from("calendar_user_lang").select("lang").eq("tg_user_id", userId).maybeSingle();
  return parseCalendarLang(data?.lang);
}

async function sendCalendar(chatId: number, lang: CalendarLang, user: SiteUser): Promise<void> {
  const markup = await attachCalendar(chatId, lang, user);
  await call("sendMessage", { chat_id: chatId, text: DONE[lang], reply_markup: markup });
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
  return true;
}

/** /start in @emigro_ebot asks for a language, then opens the Porto calendar. */
export async function handleEbotUpdate(update: Update): Promise<void> {
  const callback = update.callback_query;
  if (callback?.id) {
    const chatId = callback.message?.chat?.id;
    const userId = callback.from?.id;
    await call("answerCallbackQuery", { callback_query_id: callback.id });
    if (!chatId || !userId || callback.message?.chat?.type !== "private") return;
    // City buttons (cc:*) still hang in old chats; there is one calendar now.
    const picked = parseCalendarLang(callback.data?.replace(/^cl:/, ""));
    if (picked) await rememberLang(userId, picked);
    else if (!callback.data?.startsWith("cc:")) return;
    const lang = picked || (await savedLang(userId)) || "ru";
    await sendCalendar(chatId, lang, asUser(userId, callback.from));
    return;
  }

  const message = update.message;
  const chatId = message?.chat?.id;
  if (!chatId || message?.chat?.type !== "private" || !message.text) return;
  const invited = await sendEventInvite(chatId, message.text, message.from);
  if (invited) return;
  const restart = /^\/language(?:@\w+)?(?:\s|$)/i.test(message.text.trim());
  if (!restart) {
    const lang = await savedLang(chatId);
    if (lang) {
      await sendCalendar(chatId, lang, asUser(chatId, message.from));
      return;
    }
  }
  await call("sendMessage", { chat_id: chatId, text: ASK, reply_markup: PICKER });
}
