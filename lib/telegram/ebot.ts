import type { TelegramInlineKeyboard } from "@/lib/telegram/admin-bot";

export function ebotToken(): string | undefined {
  const token = process.env.EMIGRO_EBOT_TOKEN?.trim();
  return token || undefined;
}

const ATTEMPT_MS = 6_000;

/**
 * One Bot API call that does not fail in silence: a dropped connection is tried again, a refusal is logged.
 * Error objects are never logged, their text can contain the token.
 */
export async function ebotCall<T = unknown>(
  method: string,
  body: Record<string, unknown>,
  token = ebotToken()
): Promise<{ ok: boolean; result?: T }> {
  if (!token) return { ok: false };
  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      const res = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(body),
        cache: "no-store",
        signal: AbortSignal.timeout(ATTEMPT_MS),
      });
      const json = (await res.json().catch(() => ({}))) as { ok?: boolean; description?: string; result?: T };
      if (json.ok) return { ok: true, result: json.result };
      console.error(`[ebot] ${method} refused: ${res.status} ${json.description ?? ""}`);
      return { ok: false };
    } catch (err) {
      console.error(`[ebot] ${method} attempt ${attempt} failed: ${err instanceof Error ? err.name : "unknown"}`);
    }
  }
  return { ok: false };
}

/** Private message from @emigro_ebot. The chat id is the person's Telegram user id. */
export async function sendEbotMessage(
  chatId: string | number,
  text: string,
  replyMarkup?: TelegramInlineKeyboard
): Promise<{ success: boolean; error?: string; permanent?: boolean }> {
  const token = ebotToken();
  if (!token) return { success: false, error: "EMIGRO_EBOT_TOKEN missing" };
  const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      chat_id: chatId,
      text,
      parse_mode: "HTML",
      disable_web_page_preview: true,
      ...(replyMarkup ? { reply_markup: replyMarkup } : {}),
    }),
  });
  const json = (await res.json().catch(() => ({}))) as { ok?: boolean; description?: string };
  if (!res.ok || json.ok === false) {
    const error = json.description || res.statusText;
    const permanent = /blocked|deactivated|chat not found|initiate conversation|have no rights/i.test(error);
    return { success: false, error, permanent };
  }
  return { success: true };
}
