import { cardText, isFestive, type PublicCard } from "@/lib/countries/card";
import { COPY } from "@/lib/countries/copy";
import { reply, trackerUser } from "@/lib/countries/server";
import { cardImage, loadCard, shareLinks, type ShareRepo } from "@/lib/countries/share";
import { ebotToken } from "@/lib/telegram/ebot";

/** The picture with a button that Telegram puts in the chat. */
export function preparedCard(card: PublicCard, token: string) {
  const photo = cardImage(card, token, "wide");
  return {
    type: "photo" as const,
    id: `c_${token}`,
    photo_url: photo,
    thumbnail_url: photo,
    photo_width: 1200,
    photo_height: 630,
    caption: cardText(card),
    reply_markup: { inline_keyboard: [[{ text: card.kind === "map" ? "Compare with mine" : isFestive() ? COPY.writeLetter : COPY.makePlan, url: shareLinks(token).bot }]] },
  };
}

/** Prepares the native «send to chat» message for the person's own link. */
export async function handleShareMessage(request: Request, repo: ShareRepo): Promise<Response> {
  const user = trackerUser(request);
  if (!user) return reply(401, { error: "Open the app from Telegram" });
  const body = (await request.json().catch(() => null)) as { kind?: unknown } | null;
  if (body?.kind !== "map" && body?.kind !== "plan") return reply(400, { error: "Unknown card" });
  const botToken = user.botToken ?? ebotToken();
  if (!botToken) return reply(503, { error: "Bot is not configured" });
  try {
    const row = await repo.active(user.id, body.kind);
    const card = row && (await loadCard(row.token, repo));
    if (!row || !card) return reply(404, { error: "No active link" });
    const res = await fetch(`https://api.telegram.org/bot${botToken}/savePreparedInlineMessage`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ user_id: user.id, result: preparedCard(card, row.token), allow_user_chats: true, allow_group_chats: true, allow_channel_chats: true }),
    });
    const data = (await res.json().catch(() => null)) as { ok?: boolean; description?: string; result?: { id?: string } } | null;
    if (!data?.ok || !data.result?.id) {
      console.warn("[countries] prepare failed:", res.status, data?.description || "no id");
      return reply(502, { error: "Telegram did not prepare the message" });
    }
    return reply(200, { id: data.result.id });
  } catch {
    // Telegram's error text can contain the bot URL, so it is not logged.
    console.warn("[countries] prepare failed");
    return reply(503, { error: "Could not prepare the message" });
  }
}
