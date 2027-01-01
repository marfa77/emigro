import { ebotCall } from "@/lib/telegram/ebot";

const RU = [
  { command: "start", description: "Меню: карта стран и календарь" },
  { command: "countries", description: "🌍 Мои страны — карта" },
  { command: "calendar", description: "📅 Календарь Порту" },
  { command: "language", description: "Язык календаря" },
];

const EN = [
  { command: "start", description: "Menu: countries map & calendar" },
  { command: "countries", description: "🌍 My countries — map" },
  { command: "calendar", description: "📅 Porto calendar" },
  { command: "language", description: "Calendar language" },
];

/** Slash commands in the bot menu (@emigro_ebot). */
export async function ensureEbotCommands(): Promise<boolean> {
  const defaults = await ebotCall("setMyCommands", { commands: RU });
  const ru = await ebotCall("setMyCommands", { commands: RU, language_code: "ru" });
  const en = await ebotCall("setMyCommands", { commands: EN, language_code: "en" });
  return defaults.ok && ru.ok && en.ok;
}