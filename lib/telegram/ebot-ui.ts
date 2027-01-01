import type { CalendarLang } from "@/lib/events/calendar-locale";

export type CountriesUi = "ru" | "en";

const WELCOME: Record<CountriesUi, string> = {
  ru: "Emigro: карта стран и календарь Порту. Выберите кнопку ниже.",
  en: "Emigro: countries map and Porto calendar. Tap a button below.",
};

const CALENDAR_HINT: Record<CountriesUi, string> = {
  ru: "Календарь Порту — кнопка 📅 ниже.",
  en: "Porto calendar — tap 📅 below.",
};

export const MENU_COUNTRIES: Record<CountriesUi, string> = {
  ru: "🌍 Мои страны",
  en: "🌍 My countries",
};

export const BTN_CALENDAR: Record<CountriesUi, string> = {
  ru: "📅 Календарь",
  en: "📅 Calendar",
};

/** RU for ru/uk/be/kk Telegram clients; EN otherwise, unless calendar language is saved. */
export function countriesUi(saved: CalendarLang | null, languageCode?: string): CountriesUi {
  if (saved === "en" || saved === "orig") return "en";
  if (saved === "ru" || saved === "pt") return "ru";
  const code = (languageCode || "").toLowerCase().split("-")[0];
  if (code === "ru" || code === "uk" || code === "be" || code === "kk") return "ru";
  return "en";
}

export function welcomeText(ui: CountriesUi): string {
  return WELCOME[ui];
}

export function calendarHint(ui: CountriesUi): string {
  return CALENDAR_HINT[ui];
}

/** Calendar mini-app language; default follows countries UI. */
export function calendarLang(saved: CalendarLang | null, ui: CountriesUi): CalendarLang {
  if (saved) return saved;
  return ui === "en" ? "en" : "ru";
}