import type { TelegramInlineKeyboard } from "@/lib/telegram/admin-bot";

export function ebotToken(): string | undefined {
  const token = process.env.EMIGRO_EBOT_TOKEN?.trim();
  return token || undefined;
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
