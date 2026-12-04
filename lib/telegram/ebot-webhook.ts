import { ebotToken } from "@/lib/telegram/ebot";

const EXPECTED_WEBHOOK_PATH = "/api/telegram/ebot-webhook";

export type EbotWebhookEnsureResult = {
  ok: boolean;
  url?: string;
  changed?: boolean;
  error?: string;
  last_error_message?: string | null;
  pending_update_count?: number;
};

type WebhookInfo = {
  url?: string;
  last_error_message?: string;
  pending_update_count?: number;
};

function publicSiteOrigin(): string {
  return (
    process.env.EMIGRO_PUBLIC_SITE_URL ||
    process.env.NEXT_PUBLIC_SITE_URL ||
    "https://www.emigro.online"
  )
    .trim()
    .replace(/\/$/, "");
}

export function expectedEbotWebhookUrl(): string {
  return `${publicSiteOrigin()}${EXPECTED_WEBHOOK_PATH}`;
}

function webhookNeedsReset(info: WebhookInfo, expectedUrl: string): boolean {
  const current = (info.url || "").trim();
  if (current !== expectedUrl) return true;
  const err = (info.last_error_message || "").toLowerCase();
  if (!err) return false;
  return /401|secret|unauthorized|wrong response/.test(err);
}

/**
 * Idempotent: align @emigro_ebot webhook URL and secret with production env.
 * Never logs the bot token or TELEGRAM_WEBHOOK_SECRET.
 */
export async function ensureEbotWebhook(): Promise<EbotWebhookEnsureResult> {
  const token = ebotToken();
  if (!token) return { ok: false, error: "EMIGRO_EBOT_TOKEN missing" };

  const secret = process.env.TELEGRAM_WEBHOOK_SECRET?.trim();
  if (!secret) return { ok: false, error: "TELEGRAM_WEBHOOK_SECRET missing" };

  const expectedUrl = expectedEbotWebhookUrl();
  const apiBase = `https://api.telegram.org/bot${token}`;

  const infoRes = await fetch(`${apiBase}/getWebhookInfo`);
  const infoJson = (await infoRes.json().catch(() => ({}))) as {
    ok?: boolean;
    description?: string;
    result?: WebhookInfo;
  };
  if (!infoRes.ok || infoJson.ok === false) {
    return {
      ok: false,
      error: infoJson.description || `getWebhookInfo HTTP ${infoRes.status}`,
    };
  }

  const info = infoJson.result ?? {};
  if (!webhookNeedsReset(info, expectedUrl)) {
    return {
      ok: true,
      url: info.url || expectedUrl,
      changed: false,
      last_error_message: info.last_error_message ?? null,
      pending_update_count: info.pending_update_count,
    };
  }

  const setRes = await fetch(`${apiBase}/setWebhook`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      url: expectedUrl,
      secret_token: secret,
      allowed_updates: ["message", "callback_query"],
      drop_pending_updates: false,
    }),
  });
  const setJson = (await setRes.json().catch(() => ({}))) as { ok?: boolean; description?: string };
  if (!setRes.ok || setJson.ok === false) {
    return { ok: false, error: setJson.description || `setWebhook HTTP ${setRes.status}` };
  }

  return {
    ok: true,
    url: expectedUrl,
    changed: true,
    last_error_message: info.last_error_message ?? null,
    pending_update_count: info.pending_update_count,
  };
}