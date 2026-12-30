import { sendOwnerTelegramDm } from "@/lib/telegram";

export type NewUser = { id: number; first_name?: string; username?: string };

/** Only who it is. The map stays private, so the owner is not told about countries. */
export function newTrackerUserText(user: NewUser): string {
  return [
    `🗺 Новый человек в «Моих странах»: ${user.first_name || user.username || "без имени"}`,
    user.username ? `https://t.me/${user.username}` : "Имя пользователя в Telegram не указано",
  ].join("\n");
}

/** Someone who marks the first country, undoes it and marks another is still one new person. */
const told = new Set<number>();

/** Best effort: a failure never touches the person's map. */
export async function tellOwner(user: NewUser): Promise<void> {
  if (told.has(user.id) || String(user.id) === process.env.TELEGRAM_PRIVATE_CHAT_ID?.trim()) return;
  told.add(user.id);
  const sent = await sendOwnerTelegramDm(newTrackerUserText(user)).catch(() => ({ success: false, error: "network" }));
  if (!sent.success) console.warn("[countries] new user DM failed:", sent.error);
}
