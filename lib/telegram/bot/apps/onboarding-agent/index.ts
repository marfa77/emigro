/**
 * Conversational specialist-request onboarding (feature-flagged).
 */
import { answerStatsBotCallback, sendStatsBotMessage } from "@/lib/telegram/admin-bot";
import { inlineRows } from "@/lib/telegram/bot/markup";
import { sendHome } from "@/lib/telegram/bot/home";
import { clearSession, REQUEST_TTL_MS, setSession } from "@/lib/telegram/bot/session";
import type { BotIncoming, BotUserCtx } from "@/lib/telegram/bot/types";
import { BOT_REQUEST_CONSENT_VERSION } from "@/lib/telegram/bot/apps/request";
import { COUNTRY_LABELS } from "@/lib/telegram/bot/apps/request";
import {
  applyFieldAnswer,
  buildConsentLines,
  buildFinalScreeningAnswers,
  createInitialState,
  applyOriginPreset,
  outcomeAfterAnswer,
  questionForField,
  recordBotMessage,
  recordUserMessage,
  startOutcome,
  stateForConsent,
  type OnboardingState,
} from "@/lib/screening/onboarding-flow";
import { ONBOARDING_FIELD_ORDER, type OnboardingFieldDef } from "@/lib/screening/onboarding-fields";
import { computeOnboardingVerdict } from "@/lib/screening/onboarding-verdict";
import { saveScreeningLead } from "@/lib/screening/save";
import { createOnboardingLlm, type OnboardingLlm } from "@/lib/telegram/bot/apps/onboarding-agent/llm";

export const ONBOARDING_CALLBACK_PREFIX = "ob:";

function payloadOf(raw: Record<string, unknown> | undefined): OnboardingState {
  const p = (raw ?? {}) as Partial<OnboardingState>;
  return {
    flow: "onboarding_agent",
    answers: { ...(p.answers ?? {}) },
    onboarding: { ...(p.onboarding ?? {}) },
    transcript: [...(p.transcript ?? [])],
    phase: p.phase === "consent" ? "consent" : "collecting",
    awaitingTextFor: p.awaitingTextFor,
    source: p.source,
    reminded: p.reminded,
    stepIndex: p.stepIndex ?? 0,
  };
}

async function persist(ctx: BotUserCtx, state: OnboardingState, step: string): Promise<void> {
  await setSession({
    telegramUserId: ctx.userId,
    app: "request",
    step,
    payload: state as unknown as Record<string, unknown>,
    ttlMs: REQUEST_TTL_MS,
  });
}

function callbackRows(field: OnboardingFieldDef): Array<Array<{ text: string; callback_data: string }>> {
  const rows = (field.options ?? []).map((option, index) => [
    { text: option, callback_data: `${ONBOARDING_CALLBACK_PREFIX}${field.id}:${index}` },
  ]);
  if (field.otherLabel) {
    rows.push([{ text: field.otherLabel, callback_data: `${ONBOARDING_CALLBACK_PREFIX}${field.id}:other` }]);
  }
  return rows;
}

async function sendQuestion(
  ctx: BotUserCtx,
  state: OnboardingState,
  field: OnboardingFieldDef,
  progress: string,
  llm: OnboardingLlm,
): Promise<OnboardingState> {
  const warm = await llm.warmQuestion(field.id, questionForField(field, state), state.answers);
  const text = `${progress} · ${warm}`;
  const withBot = recordBotMessage(state, text);
  await persist(ctx, withBot, field.id);
  await sendStatsBotMessage(ctx.chatId, text, {
    parseMode: null,
    replyMarkup: field.options?.length ? inlineRows(callbackRows(field)) : undefined,
  });
  return withBot;
}

async function sendConsent(ctx: BotUserCtx, state: OnboardingState, summaryLines: string[]): Promise<void> {
  const consentState = stateForConsent(state);
  await persist(ctx, consentState, "consent");
  const body = [
    "Проверьте заявку:",
    ...summaryLines,
    "",
    "Нажимая «Отправить», вы соглашаетесь с политикой emigro.online/ru/privacy и передаёте запрос специалисту. Для вас бесплатно.",
  ].join("\n");
  await sendStatsBotMessage(ctx.chatId, body, {
    parseMode: null,
    replyMarkup: inlineRows([
      [{ text: "✅ Отправить", callback_data: `${ONBOARDING_CALLBACK_PREFIX}send` }],
      [{ text: "Начать заново", callback_data: `${ONBOARDING_CALLBACK_PREFIX}restart` }],
    ]),
  });
}

async function submit(ctx: BotUserCtx, state: OnboardingState): Promise<void> {
  const contactFields = {
    name: [ctx.firstName, ctx.lastName].filter(Boolean).join(" ").trim() || ctx.username || "Без имени",
    contact: ctx.username ? `@${ctx.username}` : `tg://user?id=${ctx.userId}`,
  };
  const answers = buildFinalScreeningAnswers(state, contactFields);
  const verdict = computeOnboardingVerdict({ answers, onboarding: state.onboarding });
  const saved = await saveScreeningLead({
    answers,
    channel: "bot",
    ref: state.source,
    consentVersion: BOT_REQUEST_CONSENT_VERSION,
    telegram: { userId: ctx.userId, chatId: ctx.chatId, username: ctx.username },
    onboarding: {
      flow_version: "2026-12-10",
      extras: state.onboarding,
      transcript: state.transcript,
    },
    screeningVerdict: verdict,
  });
  await clearSession(ctx.userId);
  await sendStatsBotMessage(
    ctx.chatId,
    saved.id
      ? "Спасибо! Мы посмотрим ваш случай и подберём специалиста — обычно за 1–2 рабочих дня. Статус можно проверить кнопкой «Мой запрос»."
      : "Заявка дошла, но сохранилась с ошибкой. Мы всё равно увидим её и ответим здесь.",
    { parseMode: null },
  );
  await sendHome(ctx);
}

async function advanceAfterAnswer(ctx: BotUserCtx, state: OnboardingState, llm: OnboardingLlm): Promise<void> {
  const outcome = outcomeAfterAnswer(state);
  if (outcome.type === "question") {
    await sendQuestion(ctx, state, outcome.field, outcome.progress, llm);
    return;
  }
  if (outcome.type === "consent") {
    await sendConsent(ctx, state, outcome.summaryLines);
    return;
  }
  await submit(ctx, state);
}

export async function startOnboardingAgent(
  ctx: BotUserCtx,
  opts: { country?: string; source?: string; goal?: string } = {},
  llm: OnboardingLlm = createOnboardingLlm(),
): Promise<void> {
  const prefill: Record<string, string> = {};
  const country = opts.country ? COUNTRY_LABELS[opts.country] : undefined;
  if (country) prefill.destination = country;
  if (opts.goal === "invest" || opts.goal === "property") prefill.goal = "Инвестиции";

  let state = createInitialState({ source: opts.source, prefill });
  const intro = recordBotMessage(
    state,
    [
      "Привет! Я помогу коротко разобрать ваш переезд и передать кейс специалисту — бесплатно.",
      "Отвечайте кнопками, где они есть; это займёт несколько минут. «Меню» — выйти в любой момент.",
    ].join("\n"),
  );
  state = intro;
  await sendStatsBotMessage(ctx.chatId, intro.transcript[intro.transcript.length - 1].text, { parseMode: null });

  const outcome = startOutcome(state);
  if (outcome.type === "question") {
    const after = await sendQuestion(ctx, state, outcome.field, outcome.progress, llm);
    void after;
    return;
  }
  if (outcome.type === "consent") await sendConsent(ctx, state, outcome.summaryLines);
}

function fieldById(id: string): OnboardingFieldDef | undefined {
  return ONBOARDING_FIELD_ORDER.find((f) => f.id === id);
}

export async function continueOnboardingAgent(
  ctx: BotUserCtx,
  incoming: BotIncoming,
  raw: Record<string, unknown>,
  currentStep: string,
  llm: OnboardingLlm = createOnboardingLlm(),
): Promise<void> {
  let state = payloadOf(raw);

  if (incoming.kind === "callback") {
    await answerStatsBotCallback(incoming.id);
    const data = incoming.data;

    if (data === `${ONBOARDING_CALLBACK_PREFIX}send`) {
      await submit(ctx, state);
      return;
    }
    if (data === `${ONBOARDING_CALLBACK_PREFIX}restart`) {
      await startOnboardingAgent(ctx, { source: state.source }, llm);
      return;
    }
    if (data === "rs:resume") {
      if (state.phase === "consent") {
        await sendConsent(ctx, state, buildConsentLines(state));
        return;
      }
      const outcome = startOutcome(state);
      if (outcome.type === "question") {
        await sendQuestion(ctx, state, outcome.field, outcome.progress, llm);
      }
      return;
    }

    const match = data.match(/^ob:([a-z_]+):(\d+|other)$/);
    if (!match) {
      const outcome = startOutcome(state);
      if (outcome.type === "question") await sendQuestion(ctx, state, outcome.field, outcome.progress, llm);
      return;
    }
    const field = fieldById(match[1]);
    if (!field) return;
    if (match[2] === "other") {
      state = { ...state, awaitingTextFor: field.id };
      await persist(ctx, state, field.id);
      await sendStatsBotMessage(ctx.chatId, "Напишите ответ одним сообщением.", { parseMode: null });
      return;
    }
    const value = field.options?.[Number(match[2])];
    if (!value) return;
    state = recordUserMessage(state, value);
    if (field.id === "origin_preset") {
      state = applyOriginPreset(state, value);
    } else if (value === "Другое" && (field.otherLabel || field.id === "family_sponsor")) {
      state = applyFieldAnswer(state, field, value);
      state = { ...state, awaitingTextFor: field.id };
      await persist(ctx, state, field.id);
      await sendStatsBotMessage(ctx.chatId, "Напишите коротко одним сообщением.", { parseMode: null });
      return;
    } else {
      state = applyFieldAnswer(state, field, value);
    }
    await advanceAfterAnswer(ctx, state, llm);
    return;
  }

  if (incoming.kind === "message") {
    const text = incoming.text.trim().slice(0, 1500);
    const fieldId = state.awaitingTextFor ?? (!fieldById(currentStep)?.options ? currentStep : undefined);
    const field = fieldId ? fieldById(fieldId) : undefined;

    if (state.phase === "consent" && text) {
      await sendConsent(ctx, state, []);
      return;
    }

    if (field && text && !field.options) {
      const clarified = await llm.clarifyFreeText(field.id, field.question, text);
      if (!clarified.ok) {
        await sendStatsBotMessage(ctx.chatId, clarified.clarification ?? "Уточните, пожалуйста.", { parseMode: null });
        return;
      }
      const value = clarified.normalized ?? text;
      state = recordUserMessage(state, value);
      state = applyFieldAnswer(state, field, value);
      await advanceAfterAnswer(ctx, state, llm);
      return;
    }

    if (field && text && state.awaitingTextFor) {
      state = recordUserMessage(state, text);
      state = applyFieldAnswer(state, field, text);
      await advanceAfterAnswer(ctx, state, llm);
      return;
    }

    await sendStatsBotMessage(ctx.chatId, "Выберите вариант кнопкой или ответьте текстом на вопрос выше.", {
      parseMode: null,
    });
    return;
  }

  const outcome = startOutcome(state);
  if (outcome.type === "question") await sendQuestion(ctx, state, outcome.field, outcome.progress, llm);
}