/**
 * Conversational onboarding agent for @emigro_chat_bot specialist requests.
 * Default OFF. When testing, set EMIGRO_BOT_ONBOARDING_AGENT=1 and restrict with chat ids.
 */

export const ONBOARDING_AGENT_ENV = "EMIGRO_BOT_ONBOARDING_AGENT";
export const ONBOARDING_CHAT_IDS_ENV = "EMIGRO_BOT_ONBOARDING_CHAT_IDS";

function flagEnabled(): boolean {
  const raw = process.env[ONBOARDING_AGENT_ENV]?.trim().toLowerCase();
  return raw === "1" || raw === "true" || raw === "yes" || raw === "on";
}

function allowlistedChatIds(): Set<number> | null {
  const raw = process.env[ONBOARDING_CHAT_IDS_ENV]?.trim();
  if (!raw) return null;
  const ids = new Set<number>();
  for (const part of raw.split(/[\s,;]+/)) {
    const id = Number(part);
    if (Number.isFinite(id)) ids.add(id);
  }
  return ids.size > 0 ? ids : null;
}

/** True when this Telegram user should get the onboarding agent instead of the fixed 11-step flow. */
export function isOnboardingAgentEnabled(telegramUserId: number): boolean {
  if (!flagEnabled()) return false;
  const allow = allowlistedChatIds();
  if (!allow) return true;
  return allow.has(telegramUserId);
}