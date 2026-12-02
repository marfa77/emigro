/**
 * Prep2Go Buddy — sister Telegram bot: language practice and exam prep
 * (CIPLE, DELE, CELI, Inburgering, CCE, DELF, Greek A2, German) for PT/ES/IT/NL/CZ/FR/GR/DE.
 *
 * Soft promo only: one line inside existing exam-prep blocks, never a separate banner.
 */

export const PREP2GO_BUDDY_HANDLE = "@prep2go_buddy_bot";
export const PREP2GO_BUDDY_BOT_BASE = "https://t.me/prep2go_buddy_bot";

/** Topic keys (UniPrep catalog) where the bot covers the language/exam. */
export const PREP2GO_BUDDY_TOPIC_KEYS = new Set([
  "portugal",
  "spain",
  "italy",
  "netherlands",
  "czechia",
  "france",
  "greece",
  "germany",
]);

export function hasPrep2GoBuddy(topicKey: string | null | undefined): boolean {
  return Boolean(topicKey && PREP2GO_BUDDY_TOPIC_KEYS.has(topicKey));
}

/**
 * t.me deep link. `start` payload is the only attribution Telegram passes on
 * (no UTM): allowed chars A-Z a-z 0-9 _ -, max 64.
 */
export function prep2GoBuddyUrl(context: string): string {
  const payload = `emigro_${context}`.replace(/[^A-Za-z0-9_-]/g, "_").slice(0, 64);
  return `${PREP2GO_BUDDY_BOT_BASE}?start=${payload}`;
}
