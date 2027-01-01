import { createHmac, createPublicKey, timingSafeEqual, verify, type KeyObject } from "crypto";

export type WebAppUser = {
  id: number;
  first_name?: string;
  username?: string;
  photo_url?: string;
};

const MAX_AGE_SECONDS = 24 * 60 * 60;

/** Telegram production Ed25519 key — third-party Mini App initData. https://core.telegram.org/bots/webapps#validating-data-for-third-party-use */
export const TELEGRAM_WEBAPP_PUBKEY_PROD = "e7bf03a2fa4602af4580703d88dda5bb59f32ed8b02a56c187fe7d34caed242d";

const ED25519_SPKI_PREFIX = Buffer.from("302a300506032b6570032100", "hex");

let cachedTelegramPubKey: KeyObject | null = null;

function telegramEd25519PublicKey(): KeyObject | null {
  if (cachedTelegramPubKey) return cachedTelegramPubKey;
  const hex = process.env.TELEGRAM_WEBAPP_PUBKEY_HEX?.trim() || TELEGRAM_WEBAPP_PUBKEY_PROD;
  if (!/^[a-f0-9]{64}$/i.test(hex)) return null;
  try {
    const raw = Buffer.from(hex, "hex");
    cachedTelegramPubKey = createPublicKey({
      key: Buffer.concat([ED25519_SPKI_PREFIX, raw]),
      format: "der",
      type: "spki",
    });
    return cachedTelegramPubKey;
  } catch {
    return null;
  }
}

export function botIdFromToken(token: string): number | null {
  const id = Number(token.split(":")[0]);
  return Number.isFinite(id) && id > 0 ? id : null;
}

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

/** Numeric bot ids for Ed25519 checks — from tokens plus optional EMIGRO_WEBAPP_BOT_IDS. */
export function webAppBotIds(): number[] {
  const ids = new Set<number>();
  for (const token of webAppBotTokens()) {
    const id = botIdFromToken(token);
    if (id) ids.add(id);
  }
  const extra = process.env.EMIGRO_WEBAPP_BOT_IDS?.split(/[,\s]+/) ?? [];
  for (const part of extra) {
    const n = Number(part.trim());
    if (Number.isFinite(n) && n > 0) ids.add(n);
  }
  return [...ids].sort((a, b) => a - b);
}

export function tokenForBotId(botId: number): string | undefined {
  return webAppBotTokens().find((token) => botIdFromToken(token) === botId);
}

export type SignatureBotAttempt = { botId: number; ok: boolean };

export type WebAppAuthDiagnosis = {
  hasInitData: boolean;
  hasHash: boolean;
  hasSignature: boolean;
  hasUser: boolean;
  authAgeSec: number | null;
  fields: string[];
  tokenSlots: number;
  peekUserId: number | null;
  result: "ok" | "no_init" | "no_tokens" | "expired" | "bad_hash" | "bad_user" | "no_hash" | "bad_signature";
  matchedTokenSlot: number | null;
  matchedBotId: number | null;
  signatureAttempts: SignatureBotAttempt[];
};

function parseWebAppUser(params: URLSearchParams): WebAppUser | null {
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

function authDateOk(params: URLSearchParams, nowMs: number): boolean {
  const authDate = Number(params.get("auth_date"));
  if (!Number.isFinite(authDate) || authDate <= 0) return false;
  return Math.floor(nowMs / 1000) - authDate <= MAX_AGE_SECONDS;
}

/** Third-party data-check-string: bot_id:WebAppData + sorted fields (no hash/signature). */
export function thirdPartyDataCheckString(botId: number | string, initData: string): string | null {
  const body = dataCheckString(initData);
  if (!body) return null;
  return `${botId}:WebAppData\n${body}`;
}

export function verifyWebAppEd25519Signature(dataCheckString: string, signatureB64url: string): boolean {
  const key = telegramEd25519PublicKey();
  if (!key) return false;
  let sig: Buffer;
  try {
    sig = Buffer.from(signatureB64url, "base64url");
  } catch {
    return false;
  }
  if (sig.length !== 64) return false;
  try {
    return verify(null, Buffer.from(dataCheckString, "utf8"), key, sig);
  } catch {
    return false;
  }
}

function signatureAttemptsFor(
  raw: string,
  nowMs: number
): { ok: true; user: WebAppUser; botId: number; attempts: SignatureBotAttempt[] } | { ok: false; attempts: SignatureBotAttempt[] } | null {
  let params: URLSearchParams;
  try {
    params = new URLSearchParams(raw);
  } catch {
    return null;
  }
  const signature = params.get("signature");
  if (!signature) return null;
  if (!authDateOk(params, nowMs)) return null;
  const attempts: SignatureBotAttempt[] = [];
  for (const botId of webAppBotIds()) {
    const check = thirdPartyDataCheckString(botId, raw);
    const pass = Boolean(check && verifyWebAppEd25519Signature(check, signature));
    attempts.push({ botId, ok: pass });
    if (pass) {
      const user = parseWebAppUser(params);
      if (user) return { ok: true, user, botId, attempts };
    }
  }
  return { ok: false, attempts };
}

/** Ed25519 third-party validation when initData includes signature (Bot API 8+). */
export function readWebAppUserBySignature(initData: string, botId: number, nowMs = Date.now()): WebAppUser | null {
  if (!initData) return null;
  let params: URLSearchParams;
  try {
    params = new URLSearchParams(initData);
  } catch {
    return null;
  }
  const signature = params.get("signature");
  if (!signature || !authDateOk(params, nowMs)) return null;
  const check = thirdPartyDataCheckString(botId, initData);
  if (!check || !verifyWebAppEd25519Signature(check, signature)) return null;
  return parseWebAppUser(params);
}

/** No secrets — for structured logs when auth fails. */
export function diagnoseWebAppAuth(initData: string | null | undefined, nowMs = Date.now()): WebAppAuthDiagnosis {
  const raw = initData?.trim() ?? "";
  const tokens = webAppBotTokens();
  const base = {
    hasInitData: Boolean(raw),
    hasHash: false,
    hasSignature: false,
    hasUser: false,
    authAgeSec: null as number | null,
    fields: [] as string[],
    tokenSlots: tokens.length,
    peekUserId: peekInitDataUserId(raw),
    result: "no_init" as WebAppAuthDiagnosis["result"],
    matchedTokenSlot: null as number | null,
    matchedBotId: null as number | null,
    signatureAttempts: [] as SignatureBotAttempt[],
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
  base.hasSignature = Boolean(params.get("signature"));
  base.hasUser = Boolean(params.get("user"));
  const authDate = Number(params.get("auth_date"));
  if (Number.isFinite(authDate) && authDate > 0) base.authAgeSec = Math.floor(nowMs / 1000) - authDate;
  if (base.authAgeSec !== null && base.authAgeSec > MAX_AGE_SECONDS) return { ...base, result: "expired" };

  if (base.hasSignature) {
    const sig = signatureAttemptsFor(raw, nowMs);
    if (sig?.attempts.length) base.signatureAttempts = sig.attempts;
    if (sig?.ok) {
      const slot = tokens.findIndex((t) => botIdFromToken(t) === sig.botId);
      return {
        ...base,
        result: "ok",
        matchedBotId: sig.botId,
        matchedTokenSlot: slot >= 0 ? slot : null,
      };
    }
  }

  if (!tokens.length && base.hasSignature) return { ...base, result: "bad_signature" };
  if (!tokens.length) return { ...base, result: "no_tokens" };
  if (!base.hasHash) return { ...base, result: base.hasSignature ? "bad_signature" : "no_hash" };

  for (let i = 0; i < tokens.length; i++) {
    if (readWebAppUserHmac(raw, tokens[i]!, nowMs)) {
      return {
        ...base,
        result: "ok",
        matchedTokenSlot: i,
        matchedBotId: botIdFromToken(tokens[i]!) ?? null,
      };
    }
  }

  if (base.hasSignature && base.signatureAttempts.some((a) => !a.ok)) return { ...base, result: "bad_signature" };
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
 * Mini App initData (HMAC).
 * secret = HMAC_SHA256(bot token, key "WebAppData").
 * https://core.telegram.org/bots/webapps#validating-data-received-via-the-mini-app
 */
export function readWebAppUser(initData: string, token: string, nowMs = Date.now()): WebAppUser | null {
  return readWebAppUserHmac(initData, token, nowMs);
}

export function readWebAppUserHmac(initData: string, token: string, nowMs = Date.now()): WebAppUser | null {
  if (!initData || !token) return null;
  let params: URLSearchParams;
  try {
    params = new URLSearchParams(initData);
  } catch {
    return null;
  }
  const received = params.get("hash");
  if (!received || !/^[a-f0-9]{64}$/i.test(received)) return null;
  if (!authDateOk(params, nowMs)) return null;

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

  return parseWebAppUser(params);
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

export type WebAppSession = { user: WebAppUser; token: string; botId: number | null };

export function openWebAppSession(initData: string | null | undefined, nowMs = Date.now()): WebAppSession | null {
  const raw = initData?.trim();
  if (!raw) return null;

  let params: URLSearchParams;
  try {
    params = new URLSearchParams(raw);
  } catch {
    return null;
  }

  if (params.get("signature") && authDateOk(params, nowMs)) {
    for (const botId of webAppBotIds()) {
      const user = readWebAppUserBySignature(raw, botId, nowMs);
      if (user) {
        const token = tokenForBotId(botId) ?? "";
        return { user, token, botId };
      }
    }
  }

  for (const token of webAppBotTokens()) {
    const user = readWebAppUserHmac(raw, token, nowMs);
    if (user) return { user, token, botId: botIdFromToken(token) };
  }
  return null;
}