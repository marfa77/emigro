import { isValidWizardSessionId } from "@/lib/assist/session-id";
import { trackServerEvent } from "@/lib/analytics/server";
import { getCorridorBySlug } from "@/lib/corridor/queries";
import { formatAssistLeadTelegramMessage } from "@/lib/leads/format-telegram";
import { createAdminClient } from "@/lib/admin/supabase";
import { assertValidLeadEmail } from "@/lib/leads/contact-validation";
import { sendOwnerTelegramDm, sendOwnerTelegramHtmlWithButtons } from "@/lib/telegram";
import { requestOwnerKeyboard } from "@/lib/screening/save";
import { publicSiteUrl } from "@/lib/site-url";

function escapeHtml(text: string): string {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

export const ASSIST_PLAN_TIER_LABELS: Record<string, string> = {
  "partner-match": "Бесплатный подбор партнёра",
  "route-check": "Подбор специалиста (старая форма)",
  accompaniment: "Сопровождение (старая форма)",
};

const PAYMENT_METHOD_LABELS: Record<string, string> = {
  paypal: "PayPal",
  telegram_stars: "Telegram Stars",
  crypto: "Crypto (USDT/USDC)",
  card: "Оплата картой (Gumroad)",
};

export type SubmitAssistLeadInput = {
  country: string;
  corridorSlug?: string;
  destinationIso2?: string;
  programRoute: string;
  planTier?: string;
  paymentMethod?: string;
  selectedProviders?: string[];
  name: string;
  contact: string;
  message: string;
  source?: string;
  sessionId?: string | null;
  preferredLanguage?: "ru" | "es" | "fr";
  /** Site path of the visitor's wizard results (`/ru/wizard/results?session=…`). */
  resultsPath?: string | null;
};

export type SubmitAssistLeadResult = {
  leadId: string | null;
  stored: boolean;
  storageError?: string;
};

export async function submitAssistLead(input: SubmitAssistLeadInput): Promise<SubmitAssistLeadResult> {
  const emailCheck = assertValidLeadEmail(input.contact);
  if ("error" in emailCheck) {
    throw new Error(emailCheck.error);
  }

  const source = input.source || "emigro_assist";
  const planTier = input.planTier || "partner-match";
  const sessionId = input.sessionId && isValidWizardSessionId(input.sessionId) ? input.sessionId : null;
  const providers = input.selectedProviders ?? [];
  const notes = [
    `Source: ${source}`,
    `Plan: ${ASSIST_PLAN_TIER_LABELS[planTier] ?? planTier}`,
    planTier === "partner-match"
      ? "Payment: бесплатно"
      : `Payment: ${PAYMENT_METHOD_LABELS[input.paymentMethod ?? ""] ?? (input.paymentMethod || "—")}`,
    `Country: ${input.country}${input.destinationIso2 ? ` (${input.destinationIso2})` : ""}`,
    `Program/route: ${input.programRoute}`,
    providers.length ? `Selected providers: ${providers.join(", ")}` : "Selected providers: —",
    input.resultsPath ? `Results: ${input.resultsPath}` : null,
    "",
    input.message,
  ]
    .filter((line): line is string => line !== null)
    .join("\n");

  let leadId: string | null = null;
  let stored = false;
  let storageError: string | undefined;

  try {
    let corridorId: string | null = null;
    if (input.corridorSlug) {
      const corridor = await getCorridorBySlug(input.corridorSlug);
      if (corridor) corridorId = corridor.id;
    }
    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from("emigro_manual_leads")
      .insert({
        corridor_id: corridorId,
        destination_iso2: input.destinationIso2 || null,
        session_id: sessionId,
        name: input.name,
        email: emailCheck.email,
        telegram: null,
        notes,
        passport_iso2: null,
        selected_program_slugs: [input.programRoute],
        preferred_language: input.preferredLanguage ?? "ru",
        status: "new",
        source,
      })
      .select("id")
      .single();
    if (error) storageError = error.message;
    else {
      leadId = data.id;
      stored = true;
    }
  } catch (err) {
    storageError = err instanceof Error ? err.message : "Lead storage failed";
  }

  await trackServerEvent("assist_lead_submitted", {
    source,
    lead_id: leadId ?? "",
    stored,
    country: input.country,
    corridor_slug: input.corridorSlug ?? "",
    provider_count: providers.length,
    plan_tier: planTier,
    payment_method: input.paymentMethod ?? "",
    session_id: sessionId ?? "",
  });

  if (storageError) {
    await trackServerEvent("lead_error", {
      source,
      country: input.country,
      corridor_slug: input.corridorSlug ?? "",
      message: storageError,
    });
  }

  const dmText = formatAssistLeadTelegramMessage({
      leadId,
      stored,
      country: input.country,
      corridorSlug: input.corridorSlug,
      programRoute: input.programRoute,
      planTier: ASSIST_PLAN_TIER_LABELS[planTier] ?? planTier,
      paymentMethod:
        planTier === "partner-match"
          ? "Бесплатно"
          : PAYMENT_METHOD_LABELS[input.paymentMethod ?? ""] ?? input.paymentMethod,
      selectedProviders: providers,
      name: input.name,
      contact: emailCheck.email,
      message: input.message,
      resultsUrl: input.resultsPath ? `${publicSiteUrl()}${input.resultsPath}` : null,
    });
  // Same owner buttons as bot/questionnaire requests: hand off / ask for details / decline.
  let tg = leadId
    ? await sendOwnerTelegramHtmlWithButtons(escapeHtml(dmText), requestOwnerKeyboard(leadId))
    : { success: false as boolean, error: "no lead id" as string | undefined };
  if (!tg.success) tg = await sendOwnerTelegramDm(dmText);
  if (!tg.success) {
    console.warn("[assist-leads] Telegram DM failed:", tg.error);
  }

  return { leadId, stored, storageError };
}
