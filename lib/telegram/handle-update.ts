import { tryHandleOwnerAgent } from "@/lib/telegram/bot/agent";
import { tryHandleOwnerUpdate } from "@/lib/telegram/bot/owner";
import { routeTelegramUpdate } from "@/lib/telegram/bot/router";
import { getLiveSession } from "@/lib/telegram/bot/session";
import {
  handlePartnerConsentCallback,
  isPartnerConsentCallback,
} from "@/lib/telegram/bot/partner-consent";
import type { TelegramMessage, TelegramUpdate } from "@/lib/telegram/bot/types";

export type { TelegramMessage, TelegramUpdate };

function telegramUserIdFromUpdate(update: TelegramUpdate): number | null {
  const raw =
    update.callback_query?.from?.id ??
    update.message?.from?.id ??
    update.edited_message?.from?.id;
  const userId = Number(raw);
  return Number.isFinite(userId) ? userId : null;
}

export async function processTelegramMessage(message: TelegramMessage): Promise<void> {
  await processTelegramUpdate({ message });
}

export async function processTelegramUpdate(update: TelegramUpdate): Promise<void> {
  const cb = update.callback_query;
  if (cb?.id && cb.data && isPartnerConsentCallback(cb.data)) {
    await handlePartnerConsentCallback({
      data: cb.data,
      fromUserId: cb.from?.id != null ? Number(cb.from.id) : undefined,
      callbackQueryId: cb.id,
    });
    return;
  }

  if (await tryHandleOwnerUpdate(update)) return;

  const userId = telegramUserIdFromUpdate(update);
  if (userId != null) {
    const session = await getLiveSession(userId);
    // Owner messages normally go to the owner agent; an open user flow (request dialogue, tax) wins so the owner can test it.
    if (session?.app === "tax" || session?.app === "request") {
      await routeTelegramUpdate(update);
      return;
    }
  }

  if (await tryHandleOwnerAgent(update)) return;
  await routeTelegramUpdate(update);
}
