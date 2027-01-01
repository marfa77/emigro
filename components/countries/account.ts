"use client";

import { isToken } from "@/lib/countries/card";
import { botEntry, userIdFromBotEntry, userIdFromInitData, webAppInitData } from "@/components/satellite/webapp-session";

export type Account = { id: string; headers: Record<string, string> };

/** The id only names the copy on this phone. The server checks the signature itself. */
export function readAccount(): Account | null {
  try {
    const initData = webAppInitData();
    const entry = botEntry();
    const initId = initData ? userIdFromInitData(initData) : null;
    const entryId = entry ? userIdFromBotEntry(entry) : null;
    if (initId && entryId && initId !== entryId) {
      return { id: String(initId), headers: { "x-telegram-init-data": initData! } };
    }
    if (initData && initId) {
      return { id: String(initId), headers: { "x-telegram-init-data": initData } };
    }
    if (entry && entryId) {
      return { id: String(entryId), headers: { "x-emigro-bot-entry": entry } };
    }
  } catch {
    /* not signed in */
  }
  return null;
}

/** JSON answer, or the status when it failed (0 for no connection). */
export async function api<T>(path: string, method = "GET", body?: unknown): Promise<T | number> {
  const abort = new AbortController();
  const timer = setTimeout(() => abort.abort(), 12_000);
  try {
    const res = await fetch(`/api/v1/countries/${path}`, {
      method,
      headers: { ...readAccount()?.headers, ...(body ? { "content-type": "application/json" } : {}) },
      body: body ? JSON.stringify(body) : undefined,
      signal: abort.signal,
    });
    return res.ok ? ((await res.json()) as T) : res.status;
  } catch {
    return 0;
  } finally {
    clearTimeout(timer);
  }
}

/** The friend's link this visit came from: ?from= or Telegram's startapp value. */
export function friendToken(): string | null {
  const token = new URLSearchParams(window.location.search).get("from") || new URLSearchParams(webAppInitData()).get("start_param") || "";
  return isToken(token) ? token : null;
}
