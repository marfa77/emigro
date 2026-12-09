/**
 * Pure onboarding flow logic (Telegram-agnostic). Covered by scripts/test-onboarding-agent-flow.ts.
 */
import type { OnboardingFieldDef } from "@/lib/screening/onboarding-fields";
import { ONBOARDING_FIELD_ORDER } from "@/lib/screening/onboarding-fields";

export const ONBOARDING_FLOW_VERSION = "2026-12-09";

export type TranscriptLine = { role: "bot" | "user"; text: string };

export type OnboardingState = {
  flow: "onboarding_agent";
  answers: Record<string, string>;
  onboarding: Record<string, string>;
  transcript: TranscriptLine[];
  phase: "collecting" | "consent";
  /** Field id waiting for free-text (buttons disabled). */
  awaitingTextFor?: string;
  source?: string;
  reminded?: boolean;
  stepIndex: number;
};

export type OnboardingFieldOutcome =
  | { type: "question"; field: OnboardingFieldDef; progress: string }
  | { type: "consent"; summaryLines: string[] }
  | { type: "complete" };

function isFamilyReunificationGoal(answers: Record<string, string>): boolean {
  const g = (answers.goal ?? "").toLowerCase();
  return g.includes("воссоедин") || g.includes("семь");
}

function hadRefusals(answers: Record<string, string>): boolean {
  return answers.refusals === "Были";
}

/** Ordered fields with skip rules — typically 6–9 visible questions. */
export function plannedFieldOrder(): OnboardingFieldDef[] {
  return ONBOARDING_FIELD_ORDER;
}

export function shouldSkipField(fieldId: string, answers: Record<string, string>): boolean {
  if (fieldId === "family_in_destination" || fieldId === "family_member_status") {
    return !isFamilyReunificationGoal(answers);
  }
  if (fieldId === "refusals_details") return !hadRefusals(answers);
  return false;
}

export function nextField(state: OnboardingState): OnboardingFieldDef | null {
  const order = plannedFieldOrder();
  for (const field of order) {
    if (state.answers[field.id] || state.onboarding[field.id]) continue;
    if (shouldSkipField(field.id, state.answers)) continue;
    return field;
  }
  return null;
}

export function progressLabel(state: OnboardingState): string {
  const order = plannedFieldOrder();
  const total = order.filter((f) => !shouldSkipField(f.id, state.answers)).length;
  const done = order.filter(
    (f) => !shouldSkipField(f.id, state.answers) && (state.answers[f.id] || state.onboarding[f.id]),
  ).length;
  const current = Math.min(done + 1, total);
  return `${current}/${total}`;
}

export function createInitialState(opts?: { source?: string; prefill?: Record<string, string> }): OnboardingState {
  return {
    flow: "onboarding_agent",
    answers: { ...(opts?.prefill ?? {}) },
    onboarding: {},
    transcript: [],
    phase: "collecting",
    source: opts?.source,
    stepIndex: 0,
  };
}

export function recordBotMessage(state: OnboardingState, text: string): OnboardingState {
  return { ...state, transcript: [...state.transcript, { role: "bot", text }] };
}

export function recordUserMessage(state: OnboardingState, text: string): OnboardingState {
  return { ...state, transcript: [...state.transcript, { role: "user", text }] };
}

export function applyFieldAnswer(
  state: OnboardingState,
  field: OnboardingFieldDef,
  value: string,
): OnboardingState {
  const trimmed = value.trim().slice(0, 1500);
  const next = { ...state, awaitingTextFor: undefined as string | undefined, stepIndex: state.stepIndex + 1 };
  if (field.store === "answers") {
    next.answers = { ...state.answers, [field.id]: trimmed };
  } else {
    next.onboarding = { ...state.onboarding, [field.id]: trimmed };
  }
  return next;
}

export function outcomeAfterAnswer(state: OnboardingState): OnboardingFieldOutcome {
  const field = nextField(state);
  if (!field) {
    if (state.phase === "consent") return { type: "complete" };
    return { type: "consent", summaryLines: buildConsentLines(state) };
  }
  return { type: "question", field, progress: progressLabel(state) };
}

export function startOutcome(state: OnboardingState): OnboardingFieldOutcome {
  const field = nextField(state);
  if (!field) return { type: "consent", summaryLines: buildConsentLines(state) };
  return { type: "question", field, progress: progressLabel(state) };
}

export function buildConsentLines(state: OnboardingState): string[] {
  const lines: string[] = [];
  const order = plannedFieldOrder();
  for (const field of order) {
    const v = state.answers[field.id] ?? state.onboarding[field.id];
    if (!v) continue;
    if (shouldSkipField(field.id, state.answers)) continue;
    lines.push(`• ${field.label}: ${v}`);
  }
  return lines;
}

/** Map onboarding help_type → screening consultation field. */
export function buildFinalScreeningAnswers(
  state: OnboardingState,
  contactFields: { name: string; contact: string },
): Record<string, string> {
  const help = state.onboarding.help_type ?? state.answers.consultation;
  const consultation =
    help && help !== "Пока не знаю"
      ? help.includes("специалист")
        ? help
        : "Подбор специалиста (юрист или агентство)"
      : "Подбор специалиста (юрист или агентство)";

  const main =
    state.onboarding.main_blocker?.trim() ||
    state.answers.main_question?.trim() ||
    state.onboarding.documents_on_hand?.trim() ||
    "Запрос через бот (онбординг-агент)";

  return {
    ...state.answers,
    ...contactFields,
    consultation,
    main_question: main,
    refusals_details: state.onboarding.refusals_details ?? state.answers.refusals_details ?? "",
  };
}

export function stateForConsent(state: OnboardingState): OnboardingState {
  return { ...state, phase: "consent" };
}
