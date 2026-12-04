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

  // `signature` is Telegram's Ed25519 field. The bot-token hash is computed without it.
  const pairs = [...new Set(params.keys())]
    .filter((key) => key !== "hash" && key !== "signature")
    .sort((a, b) => a.localeCompare(b))
    .map((key) => `${key}=${params.get(key)}`);
  const secret = createHmac("sha256", "WebAppData").update(token).digest();
  const calculated = createHmac("sha256", secret).update(pairs.join("\n")).digest("hex");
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

export function openWebAppSession(initData: string | null | undefined, nowMs = Date.now()): { user: WebAppUser; token: string } | null {
  const raw = initData?.trim();
  if (!raw) return null;
  for (const token of webAppBotTokens()) {
    const user = readWebAppUser(raw, token, nowMs);
    if (user) return { user, token };
  }
  return null;
}
