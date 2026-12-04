"use client";

import { useEffect } from "react";
import { savedEventSlugs, syncSavedEvents } from "@/components/satellite/EventSaveButton";
import { ensureWebAppSession } from "@/components/satellite/webapp-session";

type TelegramWebApp = {
  ready?: () => void;
  expand?: () => void;
  setHeaderColor?: (color: string) => void;
  setBackgroundColor?: (color: string) => void;
  initData?: string;
};

/** When the calendar is opened inside Telegram, drop the site header and paint the iOS canvas. */
export function IosCalendarFrame() {
  useEffect(() => {
    const app = (window as Window & { Telegram?: { WebApp?: TelegramWebApp }; TelegramWebviewProxy?: unknown }).Telegram?.WebApp;
    const inside = Boolean((window as Window & { TelegramWebviewProxy?: unknown }).TelegramWebviewProxy) || Boolean(app?.initData) || /Telegram/i.test(navigator.userAgent);
    if (!inside) return;
    document.documentElement.classList.add("tg-calendar");
    void ensureWebAppSession().then(() => {
      const ready = (window as Window & { Telegram?: { WebApp?: TelegramWebApp } }).Telegram?.WebApp;
      ready?.ready?.();
      ready?.expand?.();
      ready?.setHeaderColor?.("#F2F2F7");
      ready?.setBackgroundColor?.("#F2F2F7");
      syncSavedEvents(savedEventSlugs());
    });
    return () => document.documentElement.classList.remove("tg-calendar");
  }, []);
  return null;
}
