import type { TelegramInlineKeyboard, TelegramReplyKeyboard } from "@/lib/telegram/admin-bot";
import { PORTUGAL_HUB_HOST } from "@/lib/satellite/portugal";

/** Opens the Porto/Lisbon calendar inside the Telegram browser. */
export const CALENDAR_WEB_APP_URL = `https://${PORTUGAL_HUB_HOST}/calendar?app=1`;

export const MENU_REQUEST = "Подобрать специалиста";
export const MENU_STATUS = "Мой запрос";
export const MENU_CITY = "Чат города";
export const MENU_HOME = "Меню";
/** Labels from the pre-2026-11-19 keyboard that people may still have on screen. */
export const MENU_NEWS = "Новости";
export const MENU_ASSIST = "Помощь";
export const MENU_PROPERTY = "Недвижка";
export const MENU_TAX = "Налоги";

export const MENU_LABELS = [
  MENU_HOME,
  MENU_REQUEST,
  MENU_STATUS,
  MENU_CITY,
  MENU_NEWS,
  MENU_ASSIST,
  MENU_PROPERTY,
  MENU_TAX,
] as const;

export function calendarWebAppButton(): { text: string; web_app: { url: string } } {
  return { text: "Календарь", web_app: { url: CALENDAR_WEB_APP_URL } };
}

export function persistentMenuKeyboard(): TelegramReplyKeyboard {
  return {
    keyboard: [[calendarWebAppButton()], [{ text: MENU_REQUEST }], [{ text: MENU_STATUS }, { text: MENU_CITY }]],
    resize_keyboard: true,
    is_persistent: true,
  };
}

/** The button beside the message field. Opens the calendar without sending a message. */
export function calendarMenuButton(): {
  type: "web_app";
  text: string;
  web_app: { url: string };
} {
  return { type: "web_app", text: "Календарь", web_app: { url: CALENDAR_WEB_APP_URL } };
}

export function inlineRows(rows: Array<Array<{ text: string; callback_data: string }>>): TelegramInlineKeyboard {
  return { inline_keyboard: rows };
}

export function parseMenuLabel(text: string): (typeof MENU_LABELS)[number] | null {
  const clean = text.trim();
  return MENU_LABELS.find((label) => label === clean) ?? null;
}
