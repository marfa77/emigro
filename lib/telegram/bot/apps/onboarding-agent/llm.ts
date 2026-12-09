import { geminiStructuredJson } from "@/lib/telegram/bot/agent/gemini";

export type ClarifyResult = {
  ok: boolean;
  normalized?: string;
  clarification?: string;
};

export type OnboardingLlm = {
  warmQuestion: (fieldId: string, templateQuestion: string, priorAnswers: Record<string, string>) => Promise<string>;
  clarifyFreeText: (fieldId: string, question: string, userText: string) => Promise<ClarifyResult>;
};

const CLARIFY_SCHEMA = {
  type: "object",
  properties: {
    ok: { type: "boolean" },
    normalized: { type: "string" },
    clarification: { type: "string" },
  },
  required: ["ok"],
} as const;

const WARM_SCHEMA = {
  type: "object",
  properties: {
    message: { type: "string" },
  },
  required: ["message"],
} as const;

const SYSTEM_CLARIFY = `Ты помощник анкеты Emigro по переезду. Язык: русский, тёплый, короткий.
Пользователь отвечает на один вопрос. Не выдумывай юридические факты и пороги.
Если ответ ясен — ok:true и normalized (краткая формулировка ответа).
Если ответ слишком короткий или не по теме — ok:false и одно уточняющее предложение в clarification.
Не проси имя, username, телефон, email.`;

const SYSTEM_WARM = `Перефразируй вопрос анкеты Emigro по-человечески, по-русски, одно предложение, без юридических советов.
Сохрани смысл. Не добавляй имя пользователя и не проси контакты.`;

export const noopOnboardingLlm: OnboardingLlm = {
  async warmQuestion(_fieldId, templateQuestion) {
    return templateQuestion;
  },
  async clarifyFreeText(_fieldId, _question, userText) {
    const t = userText.trim();
    if (t.length < 2) return { ok: false, clarification: "Напишите чуть подробнее, одним сообщением." };
    return { ok: true, normalized: t };
  },
};

export function createOnboardingLlm(): OnboardingLlm {
  return {
    async warmQuestion(fieldId, templateQuestion, priorAnswers) {
      try {
        const prior = Object.entries(priorAnswers)
          .map(([k, v]) => `${k}: ${v}`)
          .join("\n");
        const res = await geminiStructuredJson<{ message: string }>(
          SYSTEM_WARM,
          `field_id: ${fieldId}\nquestion_template: ${templateQuestion}\nknown_answers:\n${prior || "(нет)"}`,
          WARM_SCHEMA,
          512,
        );
        return res.message?.trim() || templateQuestion;
      } catch {
        return templateQuestion;
      }
    },
    async clarifyFreeText(fieldId, question, userText) {
      const t = userText.trim();
      if (t.length < 2) return { ok: false, clarification: "Напишите чуть подробнее, одним сообщением." };
      try {
        return await geminiStructuredJson<ClarifyResult>(
          SYSTEM_CLARIFY,
          `field_id: ${fieldId}\nquestion: ${question}\nuser_answer: ${t}`,
          CLARIFY_SCHEMA,
          512,
        );
      } catch {
        return { ok: true, normalized: t };
      }
    },
  };
}