import { createHash, createHmac, timingSafeEqual } from "crypto";
import { statsBotToken } from "@/lib/telegram/admin-bot";

/**
 * Telegram sign-in shared by www.emigro.online and the satellites.
 * The widget runs on the main domain (the bot's domain in BotFather); the cookie is set on
 * .emigro.online so porto.emigro.online reads the same session. Signed with a key derived
 * from the bot token, so there is no extra secret to manage.
 */

export const SITE_SESSION_COOKIE = "emigro_tg";
export const SITE_SESSION_MAX_AGE = 180 * 24 * 60 * 60;

export type SiteUser = {
  id: number;
  first_name?: string;
  username?: string;
  photo_url?: string;
};

function key(): Buffer | null {
  const token = statsBotToken();
  return token ? createHash("sha256").update(`emigro-site-session:${token}`).digest() : null;
}

export function signSiteUser(user: SiteUser): string | null {
  const secret = key();
  if (!secret) return null;
  const body = Buffer.from(
    JSON.stringify({ id: user.id, first_name: user.first_name, username: user.username, photo_url: user.photo_url, iat: Math.floor(Date.now() / 1000) })
  ).toString("base64url");
  const mac = createHmac("sha256", secret).update(body).digest("base64url");
  return `${body}.${mac}`;
}

/** Signed onto the calendar button. A keyboard button does not receive Telegram initData. */
export function signBotEntry(user: SiteUser): string | null {
  const secret = key();
  if (!secret || !Number.isFinite(user.id) || user.id <= 0) return null;
  const body = Buffer.from(
    JSON.stringify({
      id: user.id,
      first_name: user.first_name,
      username: user.username,
      exp: Math.floor(Date.now() / 1000) + SITE_SESSION_MAX_AGE,
    })
  ).toString("base64url");
  const mac = createHmac("sha256", secret).update(`bot-entry:${body}`).digest("base64url");
  return `${body}.${mac}`;
}

export function readBotEntry(value: string | null | undefined): SiteUser | null {
  const secret = key();
  if (!secret || !value) return null;
  const trimmed = value.trim();
  const dot = trimmed.lastIndexOf(".");
  if (dot <= 0) return null;
  const body = trimmed.slice(0, dot);
  const mac = trimmed.slice(dot + 1);
  const expected = createHmac("sha256", secret).update(`bot-entry:${body}`).digest("base64url");
  const a = Buffer.from(mac);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(body, "base64url").toString("utf8")) as SiteUser & { exp?: number };
    if (!Number.isFinite(parsed.id) || parsed.id <= 0) return null;
    if (!parsed.exp || parsed.exp < Date.now() / 1000) return null;
    return { id: parsed.id, first_name: parsed.first_name, username: parsed.username };
  } catch {
    return null;
  }
}

export function readSiteUser(value: string | undefined | null): SiteUser | null {
  const secret = key();
  if (!secret || !value) return null;
  const [body, mac] = value.split(".");
  if (!body || !mac) return null;
  const expected = createHmac("sha256", secret).update(body).digest("base64url");
  const a = Buffer.from(mac);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(body, "base64url").toString("utf8")) as SiteUser & { iat?: number };
    if (!Number.isFinite(parsed.id)) return null;
    if (parsed.iat && Date.now() / 1000 - parsed.iat > SITE_SESSION_MAX_AGE) return null;
    return { id: parsed.id, first_name: parsed.first_name, username: parsed.username, photo_url: parsed.photo_url };
  } catch {
    return null;
  }
}

/** Parent domain in production, host-only on localhost and previews. */
export function sessionCookieDomain(host: string | null): string | undefined {
  const name = (host || "").split(":")[0] || "";
  return name === "emigro.online" || name.endsWith(".emigro.online") ? ".emigro.online" : undefined;
}

/** Where the login page may send the visitor back to. */
export function safeReturnUrl(next: string | null | undefined): string | null {
  if (!next) return null;
  if (next.startsWith("/") && !next.startsWith("//")) return next;
  try {
    const url = new URL(next);
    const host = url.hostname;
    if (url.protocol === "https:" && (host === "emigro.online" || host.endsWith(".emigro.online"))) return url.toString();
    if (host === "localhost" || host === "127.0.0.1") return url.toString();
  } catch {
    return null;
  }
  return null;
}
