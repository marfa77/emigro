/**
 * Onboarding agent flow + verdict tests (mocked LLM — no Telegram, no real users).
 */
import assert from "node:assert/strict";
import {
  applyFieldAnswer,
  buildFinalScreeningAnswers,
  createInitialState,
  nextField,
  outcomeAfterAnswer,
  shouldSkipField,
} from "../lib/screening/onboarding-flow";
import { ONBOARDING_FIELD_ORDER } from "../lib/screening/onboarding-fields";
import { computeOnboardingVerdict } from "../lib/screening/onboarding-verdict";
import { noopOnboardingLlm } from "../lib/telegram/bot/apps/onboarding-agent/llm";
import { isOnboardingAgentEnabled } from "../lib/screening/onboarding-flag";

process.env.EMIGRO_BOT_ONBOARDING_AGENT = "0";
assert.equal(isOnboardingAgentEnabled(999), false);
process.env.EMIGRO_BOT_ONBOARDING_AGENT = "1";
process.env.EMIGRO_BOT_ONBOARDING_CHAT_IDS = "111,222";
assert.equal(isOnboardingAgentEnabled(111), true);
assert.equal(isOnboardingAgentEnabled(333), false);
delete process.env.EMIGRO_BOT_ONBOARDING_CHAT_IDS;
assert.equal(isOnboardingAgentEnabled(333), true);

let state = createInitialState();
assert.equal(nextField(state)?.id, "citizenship");

assert.equal(shouldSkipField("family_in_destination", { goal: "Работа по найму" }), true);
assert.equal(shouldSkipField("family_in_destination", { goal: "Воссоединение с семьёй" }), false);
assert.equal(shouldSkipField("refusals_details", { refusals: "Не было" }), true);
assert.equal(shouldSkipField("refusals_details", { refusals: "Были" }), false);

const kzCzAnswers: Record<string, string> = {
  citizenship: "Казахстан",
  residence_country: "Казахстан",
  residence_status: "Гражданин",
  destination: "Чехия",
  goal: "Воссоединение с семьёй",
  timeline: "В ближайшие 3 месяца",
  household: "Только я",
  income_source: "Удалённая работа на иностранного работодателя",
  income_monthly: "€1 500–2 500",
  refusals: "Были",
};

for (const field of ONBOARDING_FIELD_ORDER) {
  if (shouldSkipField(field.id, state.answers)) continue;
  const v = (field.id in kzCzAnswers ? kzCzAnswers[field.id] : undefined) as string | undefined;
  if (!v && field.id === "refusals_details") {
    state = applyFieldAnswer(state, field, "Отказ в шенгенской визе в 2024, Италия");
    continue;
  }
  if (!v && field.store === "onboarding") {
    if (field.id === "family_in_destination") state = applyFieldAnswer(state, field, "Супруг(а), ВНЖ Чехии");
    else if (field.id === "family_member_status") state = applyFieldAnswer(state, field, "Долгосрочное пребывание / ВНЖ");
    else if (field.id === "documents_on_hand") state = applyFieldAnswer(state, field, "Загранпаспорт, апостиль на свидетельстве о браке в процессе");
    else if (field.id === "help_type") state = applyFieldAnswer(state, field, "Документы и подача заявления");
    else if (field.id === "main_blocker") state = applyFieldAnswer(state, field, "Нужна помощь со списком документов и подачей на воссоединение");
    continue;
  }
  if (!v) continue;
  const def = ONBOARDING_FIELD_ORDER.find((f) => f.id === field.id)!;
  state = applyFieldAnswer(state, def, v);
}

assert.equal(nextField(state), null);
const outcome = outcomeAfterAnswer(state);
assert.equal(outcome.type, "consent");

const final = buildFinalScreeningAnswers(state, { name: "Тест", contact: "@test_user" });
assert.match(final.main_question ?? "", /воссоединен|документ/i);

const verdict = computeOnboardingVerdict({ answers: final, onboarding: state.onboarding });
assert.equal(verdict.rule_id, "cz-kz-family-reunification");
assert.ok(verdict.score >= 50 && verdict.score <= 100);
assert.ok(verdict.red_flags.length >= 1);

async function testLlm() {
  const r = await noopOnboardingLlm.clarifyFreeText("residence_country", "Где живёте?", "Алматы");
  assert.equal(r.ok, true);
  assert.equal(r.normalized, "Алматы");
}
void testLlm().then(() => {
  console.log("onboarding-agent-flow: ok");
});