"use client";

function telegramWindow(): { initData: string; proxy: boolean } {
  const w = window as Window & { Telegram?: { WebApp?: { initData?: string } }; TelegramWebviewProxy?: unknown };
  return { initData: w.Telegram?.WebApp?.initData || "", proxy: Boolean(w.TelegramWebviewProxy) };
}

export function webAppInitData(): string {
  if (typeof window === "undefined") return "";
  return telegramWindow().initData;
}

export function insideTelegramApp(): boolean {
  if (typeof window === "undefined") return false;
  const tg = telegramWindow();
  return tg.proxy || Boolean(tg.initData) || /Telegram/i.test(navigator.userAgent);
}

/** The person already opened this page from the bot. Store that as the site session. */
export async function ensureWebAppSession(): Promise<{ name: string } | null> {
  const initData = telegramWindow().initData;
  if (!initData) return null;
  const res = await fetch("/api/v1/events/session", {
    method: "POST",
    credentials: "same-origin",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ initData }),
  });
  if (!res.ok) return null;
  const data = (await res.json()) as { user?: { name?: string } };
  return { name: data.user?.name || "Вы" };
}
