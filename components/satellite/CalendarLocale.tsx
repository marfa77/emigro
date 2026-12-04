"use client";

import { createContext, useContext, type ReactNode } from "react";
import { calendarCopy, type CalendarLang } from "@/lib/events/calendar-locale";

const LocaleContext = createContext<CalendarLang>("ru");

export function CalendarLocaleProvider({ lang, children }: { lang: CalendarLang; children: ReactNode }) {
  return <LocaleContext.Provider value={lang}>{children}</LocaleContext.Provider>;
}

export function useCalendarLang(): CalendarLang {
  return useContext(LocaleContext);
}

export function useCalendarCopy() {
  return calendarCopy(useCalendarLang());
}
