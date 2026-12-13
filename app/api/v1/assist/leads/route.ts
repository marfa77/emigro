import { NextResponse } from "next/server";
import { isValidWizardSessionId } from "@/lib/assist/session-id";
import { getProviderById } from "@/lib/providers/registry";
import { assertValidLeadEmail } from "@/lib/leads/contact-validation";
import { submitAssistLead } from "@/lib/leads/submit-assist";

type AssistLeadBody = {
  country?: string;
  country_label?: string;
  corridor_slug?: string;
  destination_iso2?: string;
  program_route?: string;
  selected_provider_ids?: unknown;
  plan_tier?: string;
  payment_method?: string;
  name?: string;
  contact?: string;
  message?: string;
  consent?: boolean;
  preferred_language?: string;
  audience?: string;
  session_id?: string;
  results_path?: string;
  source?: string;
};

function clean(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function selectedProviderNames(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((id) => getProviderById(clean(id)))
    .filter((provider): provider is NonNullable<ReturnType<typeof getProviderById>> => Boolean(provider))
    .map((provider) => provider.name);
}

export async function POST(request: Request) {
  let body: AssistLeadBody;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const country = clean(body.country_label) || clean(body.country);
  const corridorSlug = clean(body.corridor_slug);
  const destinationIso2 = clean(body.destination_iso2).toUpperCase();
  const programRoute = clean(body.program_route);
  const planTier = clean(body.plan_tier);
  const paymentMethod = clean(body.payment_method);
  const name = clean(body.name);
  const contact = clean(body.contact);
  const message = clean(body.message);
  const providers = selectedProviderNames(body.selected_provider_ids);
  const rawSessionId = clean(body.session_id);
  const sessionId = isValidWizardSessionId(rawSessionId) ? rawSessionId : null;
  const preferredRaw = clean(body.preferred_language);
  const preferredLanguage =
    preferredRaw === "es" ? "es" : preferredRaw === "fr" ? "fr" : "ru";
  const audienceRaw = clean(body.audience);
  const audience =
    audienceRaw === "latam" ? "latam" : audienceRaw === "fr_africa" ? "fr_africa" : "ru";
  const resultsPathRaw = clean(body.results_path);
  const resultsPath = /^\/(ru|es|fr|en)\/[a-z0-9/-]*results\?session=[0-9a-f-]{36}$/i.test(resultsPathRaw)
    ? resultsPathRaw
    : null;
  const sourceRaw = clean(body.source);
  const assistSource =
    sourceRaw ||
    (audience === "latam"
      ? "emigro_assist_es"
      : audience === "fr_africa"
        ? "emigro_assist_fr"
        : "emigro_assist");

  // Only what we need to reply is required. Route and details are optional: a long
  // mandatory form lost real visitors (2026-11-09, a Threads click from Germany).
  if (!country || !name || !contact) {
    return NextResponse.json({ error: "country, name, contact required" }, { status: 400 });
  }
  if (!body.consent) {
    return NextResponse.json({ error: "consent required" }, { status: 400 });
  }

  const emailCheck = assertValidLeadEmail(contact);
  if ("error" in emailCheck) {
    return NextResponse.json({ error: emailCheck.error }, { status: 400 });
  }

  let result;
  try {
    result = await submitAssistLead({
      country,
      corridorSlug: corridorSlug || undefined,
      destinationIso2: destinationIso2 || undefined,
      programRoute: programRoute || "не указано",
      planTier: planTier || undefined,
      paymentMethod: paymentMethod || undefined,
      selectedProviders: providers,
      name,
      contact: emailCheck.email,
      message: message || "(без описания)",
      source: assistSource,
      sessionId,
      preferredLanguage,
      resultsPath,
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "lead submit failed";
    return NextResponse.json({ error: msg }, { status: 400 });
  }

  return NextResponse.json({ id: result.leadId, status: "new", stored: result.stored });
}
