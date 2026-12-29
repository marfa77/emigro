import { answerStatsBotCallback, sendStatsBotMessage } from "@/lib/telegram/admin-bot";
import { sendOwnerTelegramDm } from "@/lib/telegram";
import { inlineRows } from "@/lib/telegram/bot/markup";
import type { BotIncoming, BotUserCtx } from "@/lib/telegram/bot/types";

/** Camino from Porto, 15–27 April 2027: team signup. Stateless — answers ride in callback_data (cm:...). */
export const CAMINO_START_PAYLOAD = "camino_apr2027";
export const CAMINO_GUIDE_URL = "https://porto.emigro.online/notes/put-santyago-porto-camino-portugues-2026";

const Q1 = { full: "Весь путь (12 дней)", part: "Часть: Виго → Сантьяго (5 дней)" } as const;
const Q2 = { alb: "Альберге", room: "Отдельные комнаты" } as const;
const Q3 = { first: "Первый Камино (спокойно)", exp: "Уже ходил многодневки" } as const;
type K1 = keyof typeof Q1;
type K2 = keyof typeof Q2;
type K3 = keyof typeof Q3;

export function isCaminoCallback(data: string): boolean {
  return data.startsWith("cm:");
}

export function parseCaminoCallback(data: string): { a1?: K1; a2?: K2; a3?: K3 } | null {
  if (!isCaminoCallback(data)) return null;
  const [, a1, a2, a3] = data.split(":");
  const out: { a1?: K1; a2?: K2; a3?: K3 } = {};
  if (a1) {
    if (!(a1 in Q1)) return null;
    out.a1 = a1 as K1;
  }
  if (a2) {
    if (!(a2 in Q2)) return null;
    out.a2 = a2 as K2;
  }
  if (a3) {
    if (!(a3 in Q3)) return null;
    out.a3 = a3 as K3;
  }
  return out;
}

function esc(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

export async function startCamino(ctx: BotUserCtx): Promise<void> {
  await sendStatsBotMessage(
    ctx.chatId,
    [
      "<b>Путь Сантьяго из Порту · 15–27 апреля 2027</b>",
      "Coastal (Senda Litoral) + Variante Espiritual: ~265 км пешком + лодка Traslatio, 12 ходовых дней.",
      "Участие бесплатное, каждый платит только за себя: ночлег, еду и дорогу.",
      "Рюкзак можно нести на себе или пересылать вперёд, как вам удобнее.",
      "",
      "Три коротких вопроса. 1/3 — сколько идёте?",
    ].join("\n"),
    {
      parseMode: "HTML",
      replyMarkup: inlineRows([
        [{ text: Q1.full, callback_data: "cm:full" }],
        [{ text: Q1.part, callback_data: "cm:part" }],
      ]),
    }
  );
}

export async function continueCamino(ctx: BotUserCtx, incoming: BotIncoming): Promise<void> {
  if (incoming.kind !== "callback") {
    await startCamino(ctx);
    return;
  }
  await answerStatsBotCallback(incoming.id);
  const parsed = parseCaminoCallback(incoming.data);
  if (!parsed?.a1) {
    await startCamino(ctx);
    return;
  }
  const { a1, a2, a3 } = parsed;
  if (!a2) {
    await sendStatsBotMessage(ctx.chatId, "2/3 — где ночуете?", {
      replyMarkup: inlineRows([
        [{ text: Q2.alb, callback_data: `cm:${a1}:alb` }],
        [{ text: Q2.room, callback_data: `cm:${a1}:room` }],
      ]),
    });
    return;
  }
  if (!a3) {
    await sendStatsBotMessage(ctx.chatId, "3/3 — опыт и темп?", {
      replyMarkup: inlineRows([
        [{ text: Q3.first, callback_data: `cm:${a1}:${a2}:first` }],
        [{ text: Q3.exp, callback_data: `cm:${a1}:${a2}:exp` }],
      ]),
    });
    return;
  }
  const who = ctx.username ? "@" + ctx.username : [ctx.firstName, ctx.lastName].filter(Boolean).join(" ") || "без имени";
  await sendOwnerTelegramDm(
    [
      "Камино 15–27.04.2027 — новая заявка в команду",
      `Кто: ${who} (tg id ${ctx.userId})`,
      `Маршрут: ${Q1[a1]}`,
      `Ночлег: ${Q2[a2]}`,
      `Опыт: ${Q3[a3]}`,
    ].join("\n")
  );
  await sendStatsBotMessage(
    ctx.chatId,
    [
      "<b>Записал вас в команду на 15–27 апреля 2027.</b>",
      `${esc(Q1[a1])} · ${esc(Q2[a2])} · ${esc(Q3[a3])}`,
      "Павел напишет вам лично в Telegram. План по дням — в гайде:",
      CAMINO_GUIDE_URL,
    ].join("\n"),
    { parseMode: "HTML", disableWebPagePreview: true }
  );
}
