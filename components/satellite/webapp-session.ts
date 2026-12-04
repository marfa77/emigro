"use client";

const INIT_KEY = "emigro-tg-init";
const AUTH_KEY = "emigro-bot-auth";

function fromHash(): string {
  const hash = window.location.hash.startsWith("#") ? window.location.hash.slice(1) : window.location.hash;
  if (!hash) return "";
  for (const bit of hash.split("&")) {
    const cut = bit.indexOf("=");
    if (cut < 0) continue;
    let key = "";
    try {
      key = decodeURIComponent(bit.slice(0, cut));
    } catch {
      continue;
    }
    if (key !== "tgWebAppData") continue;
    try {
      return decodeURIComponent(bit.slice(cut + 1));
    } catch {
      return "";
    }
  }
  return "";
}

/** The bot signs the person into the button. A keyboard launch has no initData. */
export function botEntry(): string {
  if (typeof window === "undefined") return "";
  try {
    const query = new URLSearchParams(window.location.search).get("auth") || "";
    if (query) sessionStorage.setItem(AUTH_KEY, query);
    return sessionStorage.getItem(AUTH_KEY) || "";
  } catch {
    return "";
  }
}

function remember(initData: string): string {
  if (!initData) return "";
  try {
    sessionStorage.setItem(INIT_KEY, initData);
  } catch {
    /* private mode */
  }
  return initData;
}

function telegramWindow(): { initData: string; proxy: boolean } {
  const w = window as Window & { Telegram?: { WebApp?: { initData?: string } }; TelegramWebviewProxy?: unknown };
  const stored = (() => {
    try {
      return sessionStorage.getItem(INIT_KEY) || "";
    } catch {
      return "";
    }
  })();
  const initData = remember(w.Telegram?.WebApp?.initData || fromHash() || stored);
  return { initData, proxy: Boolean(w.TelegramWebviewProxy) };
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

function loadTelegramWebApp(): Promise<void> {
  const w = window as Window & { Telegram?: { WebApp?: { initData?: string } } };
  if (w.Telegram?.WebApp) return Promise.resolve();
  const existing = document.querySelector("script[data-tg-webapp]");
  if (existing) {
    return new Promise((resolve) => {
      existing.addEventListener("load", () => resolve(), { once: true });
      existing.addEventListener("error", () => resolve(), { once: true });
      window.setTimeout(resolve, 1200);
    });
  }
  return new Promise((resolve) => {
    const script = document.createElement("script");
    script.src = "https://telegram.org/js/telegram-web-app.js";
    script.async = true;
    script.dataset.tgWebapp = "1";
    script.onload = () => resolve();
    script.onerror = () => resolve();
    document.head.appendChild(script);
    window.setTimeout(resolve, 1200);
  });
}

/** The person already opened this page from the bot. Store that as the site session. */
export async function ensureWebAppSession(): Promise<{ name: string } | null> {
  const auth = botEntry();
  if (auth) {
    const signed = await fetch("/api/v1/events/session", {
      method: "POST",
      credentials: "same-origin",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ auth }),
    });
    if (signed.ok) {
      const data = (await signed.json()) as { user?: { name?: string } };
      return { name: data.user?.name || "Вы" };
    }
  }
  let initData = telegramWindow().initData;
  if (!initData && insideTelegramApp()) {
    await loadTelegramWebApp();
    initData = telegramWindow().initData;
  }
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
