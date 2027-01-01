import { cardAction, cardText, isShareKind, type PublicCard } from "@/lib/countries/card";
import { COPIES, type Lang } from "@/lib/countries/copy";
import { reply, trackerUser } from "@/lib/countries/server";
import { cardImage, loadCard, requestLang, shareLinks, type ShareRepo } from "@/lib/countries/share";
import { ebotCall, ebotToken } from "@/lib/telegram/ebot";

/** The picture with a button that Telegram puts in the chat. */
export function preparedCard(card: PublicCard, token: string, lang: Lang) {
  const photo = cardImage(card, token, "wide", lang);
  return {
    type: "photo" as const,
    id: `c_${token}`,
    photo_url: photo,
    thumbnail_url: photo,
    photo_width: 1200,
    photo_height: 630,
    caption: cardText(card, lang),
    reply_markup: { inline_keyboard: [[{ text: card.kind === "map" ? COPIES[lang].compare : cardAction(card, lang), url: shareLinks(token, lang).bot }]] },
  };
}

/** Prepares the native «send to chat» message for the person's own link. */
export async function handleShareMessage(request: Request, repo: ShareRepo): Promise<Response> {
  const user = trackerUser(request);
  if (!user) return reply(401, { error: "Open the app from Telegram" });
  const body = (await request.json().catch(() => null)) as { kind?: unknown } | null;
  if (!isShareKind(body?.kind)) return reply(400, { error: "Unknown card" });
  if (body.kind !== "map") return reply(400, { error: "This card type is no longer available" });
  const botToken = user.botToken ?? ebotToken();
  if (!botToken) return reply(503, { error: "Bot is not configured" });
  try {
    const row = await repo.active(user.id, body.kind);
    const card = row && (await loadCard(row.token, repo));
    if (!row || !card) return reply(404, { error: "No active link" });
    const prepared = await ebotCall<{ id?: string }>(
      "savePreparedInlineMessage",
      { user_id: user.id, result: preparedCard(card, row.token, requestLang(request)), allow_user_chats: true, allow_group_chats: true, allow_channel_chats: true },
      botToken
    );
    return prepared.result?.id ? reply(200, { id: prepared.result.id }) : reply(502, { error: "Telegram did not prepare the message" });
  } catch {
    console.warn("[countries] prepare failed");
    return reply(503, { error: "Could not prepare the message" });
  }
}
