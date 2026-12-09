/**
 * Onboarding agent flow + verdict tests (mocked LLM — no Telegram, no real users).
 */
import assert from "node:assert/strict";
import {
  buildFinalScreeningAnswers,
  createInitialState,
  nextField,
  outcomeAfterAnswer,
  simulateFieldSteps,
  shouldSkipField,
  visibleFieldIds,
} from "../lib/screening/onboarding-flow";
import { computeOnboardingVerdict, formatVerdictForOwner } from "../lib/screening/onboarding-verdict";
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
assert.equal(nextField(state)?.id, "origin_preset");

assert.equal(shouldSkipField("family_sponsor", { goal: "Работа по найму" }), true);
assert.equal(shouldSkipField("family_sponsor", { goal: "Воссоединение с семьёй" }), false);
assert.equal(shouldSkipField("household", { goal: "Воссоединение с семьёй" }), true);

const PRESET_KZ = "Казахстан: гражданин, живу в Казахстане";

const { state: kzState, fieldIds } = simulateFieldSteps([
  { fieldId: "origin_preset", value: PRESET_KZ },
  { fieldId: "destination", value: "Чехия" },
  { fieldId: "goal", value: "Воссоединение с семьёй" },
  { fieldId: "timeline", value: "В ближайшие 3 месяца" },
  { fieldId: "family_sponsor", value: "Супруг(а) — ВНЖ" },
  { fieldId: "income_source", value: "Удалённая работа на иностранного работодателя" },
  { fieldId: "income_monthly", value: "€1 500–2 500" },
  { fieldId: "refusals", value: "Были" },
  {
    fieldId: "final_notes",
    value:
      "Отказ Шенген Италия 2024. Загранпаспорт, апостиль на браке в процессе. Нужна помощь со списком документов и подачей.",
  },
]);

assert.equal(fieldIds.length, 9, "KZ→CZ case must be exactly 9 user steps");
assert.equal(new Set(fieldIds).size, fieldIds.length, "no duplicate questions in KZ path");
assert.equal(nextField(kzState), null);
assert.equal(outcomeAfterAnswer(kzState).type, "consent");

const plan = visibleFieldIds(kzState);
assert.equal(plan.length, 9);
assert.ok(!plan.includes("household"));
assert.ok(!plan.includes("citizenship"));

const final = buildFinalScreeningAnswers(kzState, { name: "Тест", contact: "@test_user" });
assert.equal(final.citizenship, "Казахстан");
assert.equal(final.household, "Только я");
assert.match(final.main_question ?? "", /документ/i);

const verdict = computeOnboardingVerdict({ answers: final, onboarding: kzState.onboarding });
assert.equal(verdict.rule_id, "cz-kz-family-reunification");
assert.ok(verdict.score >= 50 && verdict.score <= 100);
assert.ok(verdict.red_flags.length >= 1);
assert.ok(formatVerdictForOwner(verdict).includes("Скрининг"));

async function testLlm() {
  const r = await noopOnboardingLlm.clarifyFreeText("residence_country", "Где живёте?", "Казахстан");
  assert.equal(r.ok, true);
}
void testLlm().then(() => {
  console.log("onboarding-agent-flow: ok");
});