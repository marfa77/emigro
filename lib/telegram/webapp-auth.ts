import { createHmac, timingSafeEqual } from "crypto";

export type WebAppUser = {
  id: number;
  first_name?: string;
  username?: string;
  photo_url?: string;
};

const MAX_AGE_SECONDS = 24 * 60 * 60;

/** Bots that may open the calendar. The token that signed initData is the one that may prepare a share. */
export function webAppBotTokens(): string[] {
  const raw = [
    process.env.EMIGRO_EBOT_TOKEN,
    process.env.EMIGRO_CHAT_BOT_TOKEN,
    process.env.EMIGRO_BOT_TOKEN,
    process.env.EMIGRO_NEWS_BOT_TOKEN,
    process.env.TELEGRAM_BOT_TOKEN,
  ];
  const tokens: string[] = [];
  for (const item of raw) {
    const token = item?.trim();
    if (token && !tokens.includes(token)) tokens.push(token);
  }
  return tokens;
}

export type WebAppAuthDiagnosis = {
  hasInitData: boolean;
  hasHash: boolean;
  hasUser: boolean;
  authAgeSec: number | null;
  fields: string[];
  tokenSlots: number;
  peekUserId: number | null;
  result: "ok" | "no_init" | "no_tokens" | "expired" | "bad_hash" | "bad_user" | "no_hash";
  matchedTokenSlot: number | null;
};

/** No secrets — for structured logs when auth fails. */
export function diagnoseWebAppAuth(initData: string | null | undefined, nowMs = Date.now()): WebAppAuthDiagnosis {
  const raw = initData?.trim() ?? "";
  const tokens = webAppBotTokens();
  const base = {
    hasInitData: Boolean(raw),
    hasHash: false,
    hasUser: false,
    authAgeSec: null as number | null,
    fields: [] as string[],
    tokenSlots: tokens.length,
    peekUserId: peekInitDataUserId(raw),
    result: "no_init" as WebAppAuthDiagnosis["result"],
    matchedTokenSlot: null as number | null,
  };
  if (!raw) return base;
  let params: URLSearchParams;
  try {
    params = new URLSearchParams(raw);
  } catch {
    return { ...base, result: "bad_user" };
  }
  base.fields = [...new Set(params.keys())].sort();
  base.hasHash = Boolean(params.get("hash"));
  base.hasUser = Boolean(params.get("user"));
  const authDate = Number(params.get("auth_date"));
  if (Number.isFinite(authDate) && authDate > 0) base.authAgeSec = Math.floor(nowMs / 1000) - authDate;
  if (!tokens.length) return { ...base, result: "no_tokens" };
  if (!base.hasHash) return { ...base, result: "no_hash" };
  if (base.authAgeSec !== null && base.authAgeSec > MAX_AGE_SECONDS) return { ...base, result: "expired" };
  for (let i = 0; i < tokens.length; i++) {
    if (readWebAppUser(raw, tokens[i]!, nowMs)) {
      return { ...base, result: "ok", matchedTokenSlot: i };
    }
  }
  return { ...base, result: "bad_hash" };
}

export function peekInitDataUserId(initData: string): number | null {
  if (!initData) return null;
  try {
    const id = (JSON.parse(new URLSearchParams(initData).get("user") || "{}") as { id?: unknown }).id;
    const n = Number(id);
    return Number.isFinite(n) && n > 0 ? n : null;
  } catch {
    return null;
  }
}

/**
 * Mini App initData.
 * secret = HMAC_SHA256(bot token, key "WebAppData").
 * https://core.telegram.org/bots/webapps#validating-data-received-via-the-mini-app
 */
export function readWebAppUser(initData: string, token: string, nowMs = Date.now()): WebAppUser | null {
  if (!initData || !token) return null;
  let params: URLSearchParams;
  try {
    params = new URLSearchParams(initData);
  } catch {
    return null;
  }
  const received = params.get("hash");
  if (!received || !/^[a-f0-9]{64}$/i.test(received)) return null;
  const authDate = Number(params.get("auth_date"));
  if (!Number.isFinite(authDate) || authDate <= 0) return null;
  if (Math.floor(nowMs / 1000) - authDate > MAX_AGE_SECONDS) return null;

  const check = dataCheckString(initData);
  if (!check) return null;
  const secret = createHmac("sha256", "WebAppData").update(token).digest();
  const calculated = createHmac("sha256", secret).update(check).digest("hex");
  try {
    const a = Buffer.from(calculated, "utf8");
    const b = Buffer.from(received, "utf8");
    if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  } catch {
    return null;
  }

  const rawUser = params.get("user");
  if (!rawUser) return null;
  try {
    const user = JSON.parse(rawUser) as { id?: unknown; first_name?: unknown; username?: unknown; photo_url?: unknown };
    const id = Number(user.id);
    if (!Number.isFinite(id) || id <= 0) return null;
    return {
      id,
      first_name: typeof user.first_name === "string" ? user.first_name : undefined,
      username: typeof user.username === "string" ? user.username : undefined,
      photo_url: typeof user.photo_url === "string" ? user.photo_url : undefined,
    };
  } catch {
    return null;
  }
}

/** Build the data-check-string from the raw initData query (decoded values per Telegram examples). */
export function dataCheckString(initData: string): string | null {
  let params: URLSearchParams;
  try {
    params = new URLSearchParams(initData);
  } catch {
    return null;
  }
  const pairs = [...new Set(params.keys())]
    .filter((key) => key !== "hash" && key !== "signature")
    .sort((a, b) => a.localeCompare(b))
    .map((key) => {
      const value = params.get(key);
      return value === null ? null : `${key}=${value}`;
    })
    .filter((line): line is string => Boolean(line));
  return pairs.length ? pairs.join("\n") : null;
}

export function openWebAppSession(initData: string | null | undefined, nowMs = Date.now()): { user: WebAppUser; token: string } | null {
  const raw = initData?.trim();
  if (!raw) return null;
  for (const token of webAppBotTokens()) {
    const user = readWebAppUser(raw, token, nowMs);
    if (user) return { user, token };
  }
  return null;
}