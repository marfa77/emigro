"use client";

import { useEffect, useLayoutEffect } from "react";
import { useRouter } from "next/navigation";
import { savedEventSlugs, syncSavedEvents } from "@/components/satellite/EventSaveButton";
import {
  parseCalendarCity,
  parseCalendarLang,
  readCalendarLangCookie,
  writeCalendarCityCookie,
  writeCalendarLangCookie,
  type CalendarCity,
} from "@/lib/events/calendar-locale";
import { botEntry, ensureWebAppSession, webAppInitData } from "@/components/satellite/webapp-session";

type TelegramWebApp = {
  ready?: () => void;
  expand?: () => void;
  setHeaderColor?: (color: string) => void;
  setBackgroundColor?: (color: string) => void;
  initData?: string;
};

/** When the calendar is opened inside Telegram, drop the site header and paint the iOS canvas. */
export function IosCalendarFrame() {
  const router = useRouter();
  useLayoutEffect(() => {
    const queryLang = parseCalendarLang(new URLSearchParams(window.location.search).get("lang"));
    if (queryLang) writeCalendarLangCookie(queryLang);
    const city = cityFromPath(window.location.pathname);
    if (city) writeCalendarCityCookie(city);
  }, []);
  useEffect(() => {
    const app = (window as Window & { Telegram?: { WebApp?: TelegramWebApp }; TelegramWebviewProxy?: unknown }).Telegram?.WebApp;
    const inside =
      new URLSearchParams(window.location.search).get("app") === "1" ||
      Boolean((window as Window & { TelegramWebviewProxy?: unknown }).TelegramWebviewProxy) ||
      Boolean(app?.initData) ||
      /Telegram/i.test(navigator.userAgent);
    if (!inside) return;
    document.documentElement.classList.add("tg-calendar");
    void ensureWebAppSession().then(async () => {
      const ready = (window as Window & { Telegram?: { WebApp?: TelegramWebApp } }).Telegram?.WebApp;
      ready?.ready?.();
      ready?.expand?.();
      ready?.setHeaderColor?.("#F2F2F7");
      ready?.setBackgroundColor?.("#F2F2F7");
      syncSavedEvents(savedEventSlugs());
      const initData = webAppInitData();
      const auth = botEntry();
      const headers: Record<string, string> = {};
      if (initData) headers["x-telegram-init-data"] = initData;
      if (auth) headers["x-bot-entry"] = auth;
      const params = new URLSearchParams(window.location.search);
      const queryLang = parseCalendarLang(params.get("lang"));
      const here = cityFromPath(window.location.pathname);
      const res = await fetch("/api/v1/events/locale", { headers, cache: "no-store", credentials: "same-origin" });
      if (!res.ok) return;
      const data = (await res.json()) as { lang?: string | null; city?: string | null };
      const lang = parseCalendarLang(data.lang);
      const city = parseCalendarCity(data.city);
      const langChanged = Boolean(lang && lang !== readCalendarLangCookie());
      if (langChanged && lang) writeCalendarLangCookie(lang);
      if (city) writeCalendarCityCookie(city);
      const onListRoot = /\/calendar\/?$/.test(window.location.pathname);
      if (onListRoot && !here && city) {
        router.replace(`/calendar/${city}?app=1&lang=${queryLang || lang || "ru"}`);
        return;
      }
      if (langChanged && !queryLang) router.refresh();
    });
    return () => document.documentElement.classList.remove("tg-calendar");
  }, [router]);
  return null;
}

function cityFromPath(pathname: string): CalendarCity | null {
  if (/\/porto\/?$/.test(pathname)) return "porto";
  if (/\/lisboa\/?$/.test(pathname)) return "lisboa";
  return null;
}
