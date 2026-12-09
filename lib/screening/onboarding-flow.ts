/**
 * Pure onboarding flow logic (Telegram-agnostic). Covered by scripts/test-onboarding-agent-flow.ts.
 */
import type { OnboardingFieldDef } from "@/lib/screening/onboarding-fields";
import {
  ONBOARDING_FIELD_ORDER,
  ORIGIN_PRESET_MAP,
} from "@/lib/screening/onboarding-fields";

export const ONBOARDING_FLOW_VERSION = "2026-12-10";

export type TranscriptLine = { role: "bot" | "user"; text: string };

export type OnboardingState = {
  flow: "onboarding_agent";
  answers: Record<string, string>;
  onboarding: Record<string, string>;
  transcript: TranscriptLine[];
  phase: "collecting" | "consent";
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

function usesOriginCustomPath(state: OnboardingState): boolean {
  return state.onboarding.origin_preset === "Другое";
}

function originCustomComplete(state: OnboardingState): boolean {
  return Boolean(
    state.answers.citizenship && state.answers.residence_country && state.answers.residence_status,
  );
}

export function fieldIsComplete(fieldId: string, state: OnboardingState): boolean {
  const field = ONBOARDING_FIELD_ORDER.find((f) => f.id === fieldId);
  if (!field) return false;
  if (fieldId === "origin_preset") {
    if (state.onboarding.origin_preset === "Другое") return originCustomComplete(state);
    return Boolean(state.onboarding.origin_preset && ORIGIN_PRESET_MAP[state.onboarding.origin_preset]);
  }
  if (fieldId === "citizenship" || fieldId === "residence_country" || fieldId === "residence_status") {
    if (!usesOriginCustomPath(state)) return true;
  }
  if (shouldSkipField(fieldId, state.answers)) return true;
  return Boolean(state.answers[fieldId] ?? state.onboarding[fieldId]);
}

/** Field ids the user will actually answer for this in-progress case (honest progress bar). */
export function visibleFieldIds(state: OnboardingState): string[] {
  const { answers } = state;
  const ids: string[] = ["origin_preset"];
  if (usesOriginCustomPath(state)) {
    ids.push("citizenship", "residence_country", "residence_status");
  }
  ids.push("destination", "goal", "timeline");
  if (answers.goal) {
    if (isFamilyReunificationGoal(answers)) ids.push("family_sponsor");
    else ids.push("household");
  }
  ids.push("income_source", "income_monthly", "refusals", "final_notes");
  return ids.filter((id) => !shouldSkipField(id, answers));
}

export function plannedFieldOrder(): OnboardingFieldDef[] {
  return ONBOARDING_FIELD_ORDER;
}

export function shouldSkipField(fieldId: string, answers: Record<string, string>): boolean {
  if (fieldId === "citizenship" || fieldId === "residence_country" || fieldId === "residence_status") {
    return false;
  }
  if (fieldId === "household") return isFamilyReunificationGoal(answers);
  if (fieldId === "family_sponsor") return !isFamilyReunificationGoal(answers);
  return false;
}

function shouldSkipInState(fieldId: string, state: OnboardingState): boolean {
  if (fieldId === "citizenship" || fieldId === "residence_country" || fieldId === "residence_status") {
    if (!usesOriginCustomPath(state)) return true;
    return false;
  }
  return shouldSkipField(fieldId, state.answers);
}

export function questionForField(field: OnboardingFieldDef, state: OnboardingState): string {
  if (field.id === "family_sponsor") {
    const dest = state.answers.destination?.trim() || "стране назначения";
    return `Кто из близких уже в ${dest} и на каком статусе?`;
  }
  if (field.id === "final_notes") {
    if (state.answers.refusals === "Были") {
      return "Последний шаг: кратко — где и когда был отказ; какие документы уже есть; чем помочь в первую очередь.";
    }
    return "Последний шаг: какие документы уже есть и чем помочь в первую очередь (документы, подача, где застряли).";
  }
  return field.question;
}

export function nextField(state: OnboardingState): OnboardingFieldDef | null {
  const plan = visibleFieldIds(state);
  for (const id of plan) {
    if (shouldSkipInState(id, state)) continue;
    if (fieldIsComplete(id, state)) continue;
    return ONBOARDING_FIELD_ORDER.find((f) => f.id === id) ?? null;
  }
  return null;
}

export function progressLabel(state: OnboardingState): string {
  const plan = visibleFieldIds(state);
  const done = plan.filter((id) => fieldIsComplete(id, state)).length;
  const current = Math.min(done + 1, plan.length);
  return `${current}/${plan.length}`;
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

export function applyOriginPreset(state: OnboardingState, label: string): OnboardingState {
  const next = {
    ...state,
    awaitingTextFor: undefined as string | undefined,
    stepIndex: state.stepIndex + 1,
    onboarding: { ...state.onboarding, origin_preset: label },
  };
  const mapped = ORIGIN_PRESET_MAP[label];
  if (mapped) {
    next.answers = { ...state.answers, ...mapped };
  }
  return next;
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
  for (const id of visibleFieldIds(state)) {
    const field = ONBOARDING_FIELD_ORDER.find((f) => f.id === id);
    if (!field) continue;
    let v = state.answers[field.id] ?? state.onboarding[field.id];
    if (id === "origin_preset" && state.onboarding.origin_preset && ORIGIN_PRESET_MAP[state.onboarding.origin_preset]) {
      v = state.onboarding.origin_preset;
    }
    if (!v) continue;
    lines.push(`• ${field.label}: ${v}`);
  }
  return lines;
}

export function buildFinalScreeningAnswers(
  state: OnboardingState,
  contactFields: { name: string; contact: string },
): Record<string, string> {
  const notes = state.onboarding.final_notes?.trim() ?? "";
  const household =
    state.answers.household ??
    (isFamilyReunificationGoal(state.answers) ? "Только я" : state.answers.household ?? "");

  return {
    ...state.answers,
    household,
    ...contactFields,
    consultation: "Подбор специалиста (юрист или агентство)",
    main_question: notes || "Запрос через бот (онбординг-агент)",
    refusals_details: state.answers.refusals === "Были" ? notes : "",
  };
}

export function stateForConsent(state: OnboardingState): OnboardingState {
  return { ...state, phase: "consent" };
}

/** Simulate button/text steps for regression tests (no Telegram). Returns field ids answered in order. */
export function simulateFieldSteps(actions: Array<{ fieldId: string; value: string }>): {
  state: OnboardingState;
  fieldIds: string[];
} {
  let state = createInitialState();
  const fieldIds: string[] = [];
  for (const action of actions) {
    const field = ONBOARDING_FIELD_ORDER.find((f) => f.id === action.fieldId);
    if (!field) continue;
    fieldIds.push(action.fieldId);
    if (action.fieldId === "origin_preset") {
      state = recordUserMessage(state, action.value);
      state = applyOriginPreset(state, action.value);
      continue;
    }
    state = recordUserMessage(state, action.value);
    state = applyFieldAnswer(state, field, action.value);
  }
  return { state, fieldIds };
}