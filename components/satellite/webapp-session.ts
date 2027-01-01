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

export function userIdFromInitData(initData: string): number | null {
  if (!initData) return null;
  try {
    const id = (JSON.parse(new URLSearchParams(initData).get("user") || "{}") as { id?: number }).id;
    return typeof id === "number" && id > 0 ? id : null;
  } catch {
    return null;
  }
}

export function userIdFromBotEntry(entry: string): number | null {
  if (!entry) return null;
  try {
    const body = entry.split(".")[0]!.replace(/-/g, "+").replace(/_/g, "/");
    const padded = body + "=".repeat((4 - (body.length % 4)) % 4);
    const id = (JSON.parse(atob(padded)) as { id?: number }).id;
    return typeof id === "number" && id > 0 ? id : null;
  } catch {
    return null;
  }
}

function clearStoredAuth(): void {
  try {
    sessionStorage.removeItem(INIT_KEY);
    sessionStorage.removeItem(AUTH_KEY);
  } catch {
    /* private mode */
  }
}

/** Drop stale credentials when Telegram reports a different person than we cached. */
function reconcileStoredIdentity(liveInitData: string, authFromUrl: string): void {
  const liveId = userIdFromInitData(liveInitData);
  let storedInit = "";
  let storedAuth = "";
  try {
    storedInit = sessionStorage.getItem(INIT_KEY) || "";
    storedAuth = sessionStorage.getItem(AUTH_KEY) || "";
  } catch {
    return;
  }
  const storedInitId = userIdFromInitData(storedInit);
  const storedAuthId = userIdFromBotEntry(storedAuth);
  const urlAuthId = userIdFromBotEntry(authFromUrl);

  const canonical = liveId ?? urlAuthId;
  if (!canonical) return;

  if (storedInitId && storedInitId !== canonical) clearStoredAuth();
  else if (storedAuthId && storedAuthId !== canonical) {
    try {
      sessionStorage.removeItem(AUTH_KEY);
    } catch {
      /* ignore */
    }
  }
  if (liveId && storedAuthId && storedAuthId !== liveId) {
    try {
      sessionStorage.removeItem(AUTH_KEY);
    } catch {
      /* ignore */
    }
  }
}

/** The bot signs the person into the button. A keyboard launch has no initData. */
export function botEntry(): string {
  if (typeof window === "undefined") return "";
  try {
    const query = new URLSearchParams(window.location.search).get("auth") || "";
    const liveInit = (() => {
      const w = window as Window & { Telegram?: { WebApp?: { initData?: string } } };
      return w.Telegram?.WebApp?.initData || fromHash() || "";
    })();
    reconcileStoredIdentity(liveInit, query);
    if (query) sessionStorage.setItem(AUTH_KEY, query);
    const stored = sessionStorage.getItem(AUTH_KEY) || "";
    const initId = userIdFromInitData(liveInit || sessionStorage.getItem(INIT_KEY) || "");
    const authId = userIdFromBotEntry(stored);
    if (initId && authId && initId !== authId) return "";
    return stored;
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

function telegramWindow(): { initData: string; proxy: boolean; inTelegram: boolean } {
  const w = window as Window & { Telegram?: { WebApp?: { initData?: string } }; TelegramWebviewProxy?: unknown };
  const proxy = Boolean(w.TelegramWebviewProxy);
  const inTelegram = proxy || /Telegram/i.test(navigator.userAgent);
  const live = w.Telegram?.WebApp?.initData || fromHash() || "";
  let stored = "";
  try {
    stored = sessionStorage.getItem(INIT_KEY) || "";
  } catch {
    stored = "";
  }

  if (live) {
    reconcileStoredIdentity(live, new URLSearchParams(window.location.search).get("auth") || "");
    return { initData: remember(live), proxy, inTelegram };
  }

  // Inside Telegram with empty initData: never resurrect another person's cached initData.
  if (inTelegram) {
    if (stored) clearStoredAuth();
    return { initData: "", proxy, inTelegram };
  }

  return { initData: stored, proxy, inTelegram };
}

export function webAppInitData(): string {
  if (typeof window === "undefined") return "";
  return telegramWindow().initData;
}

export function insideTelegramApp(): boolean {
  if (typeof window === "undefined") return false;
  return telegramWindow().inTelegram || Boolean(telegramWindow().initData);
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