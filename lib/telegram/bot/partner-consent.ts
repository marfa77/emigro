/**
 * Partner-consent ask in @emigro_chat_bot: we ask a lead whether we may pass their Telegram
 * to a partner (e.g. an immigration lawyer). Buttons `pc:yes:<leadId>` / `pc:no:<leadId>` record the
 * answer in emigro_manual_leads.lead_packet.partner_consent, thank the person and tell the owner.
 *
 * The ask itself is sent once by the hourly cron (/api/cron/bot-request-reminders) when
 * lead_packet.partner_consent_outreach.status === "approved" (set by ops after Pavel's «да»).
 */
import { createAdminClient } from "@/lib/admin/supabase";
import { sendOwnerTelegramDm } from "@/lib/telegram";
import { answerStatsBotCallback, sendStatsBotMessage } from "@/lib/telegram/admin-bot";
import { inlineRows } from "@/lib/telegram/bot/markup";

export const PARTNER_CONSENT_CALLBACK_PREFIX = "pc:";

const CALLBACK_RE = /^pc:(yes|no):([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})$/i;

type PartnerConsent = { partner?: string; answer?: "yes" | "no"; at?: string };
type Outreach = {
  partner?: string;
  status?: "approved" | "sending" | "sent" | "failed";
  text?: string;
  approved_at?: string;
  sending_at?: string;
  sent_at?: string;
  message_id?: number;
  error?: string;
};

export function isPartnerConsentCallback(data: string): boolean {
  return CALLBACK_RE.test(data.trim());
}

function lisbonTime(iso: string): string {
  return new Date(iso).toLocaleString("ru-RU", { timeZone: "Europe/Lisbon", hour: "2-digit", minute: "2-digit", day: "2-digit", month: "2-digit" });
}

export async function handlePartnerConsentCallback(args: {
  data: string;
  fromUserId?: number;
  callbackQueryId: string;
}): Promise<boolean> {
  const match = args.data.trim().match(CALLBACK_RE);
  if (!match) return false;
  const answer: "yes" | "no" = match[1].toLowerCase() === "yes" ? "yes" : "no";
  const leadId = match[2].toLowerCase();

  const supabase = createAdminClient();
  const { data: lead, error } = await supabase
    .from("emigro_manual_leads")
    .select("id, name, telegram, lead_packet")
    .eq("id", leadId)
    .maybeSingle();
  if (error || !lead) {
    await answerStatsBotCallback(args.callbackQueryId, "Заявка не найдена.");
    return true;
  }

  const packet = (lead.lead_packet ?? {}) as Record<string, unknown>;
  const tg = packet.telegram as { user_id?: number; username?: string } | undefined;
  // Only the lead themself can answer.
  if (!tg?.user_id || !args.fromUserId || Number(tg.user_id) !== Number(args.fromUserId)) {
    await answerStatsBotCallback(args.callbackQueryId);
    return true;
  }

  const existing = packet.partner_consent as PartnerConsent | undefined;
  if (existing?.answer) {
    await answerStatsBotCallback(
      args.callbackQueryId,
      existing.answer === "yes" ? "Вы уже ответили: «Да, передайте»." : "Вы уже ответили: «Нет, спасибо»."
    );
    return true;
  }

  const at = new Date().toISOString();
  // Re-read right before writing so a concurrent cron update of partner_consent_outreach is kept.
  const { data: fresh } = await supabase.from("emigro_manual_leads").select("lead_packet").eq("id", leadId).maybeSingle();
  const basePacket = ((fresh?.lead_packet ?? packet) as Record<string, unknown>);
  if ((basePacket.partner_consent as PartnerConsent | undefined)?.answer) {
    await answerStatsBotCallback(args.callbackQueryId, "Ваш ответ уже записан.");
    return true;
  }
  const outreach = (basePacket.partner_consent_outreach ?? {}) as Outreach;
  const partner = outreach.partner ?? "kadiev";
  const { error: updateError } = await supabase
    .from("emigro_manual_leads")
    .update({ lead_packet: { ...basePacket, partner_consent: { partner, answer, at } } })
    .eq("id", leadId);
  if (updateError) {
    console.error("[partner-consent] save failed:", updateError.message);
    await answerStatsBotCallback(args.callbackQueryId, "Не получилось сохранить ответ, попробуйте ещё раз.");
    return true;
  }

  await answerStatsBotCallback(args.callbackQueryId);
  const chatId = Number(tg.user_id);
  await sendStatsBotMessage(
    chatId,
    answer === "yes"
      ? "Спасибо! Передадим ваш Telegram адвокату. Мы не берём с вас денег."
      : "Поняли, спасибо. Ваш контакт никому не передаём.",
    { parseMode: null }
  );

  const who = `${(lead.name as string) || "Лид"}${tg.username ? ` (@${tg.username})` : ""}`;
  await sendOwnerTelegramDm(
    [
      `Ответ на вопрос о передаче контакта партнёру (${partner})`,
      `${who}: ${answer === "yes" ? "✅ Да, передайте" : "❌ Нет, спасибо"}`,
      `Время: ${lisbonTime(at)} (Лиссабон)`,
      `Заявка: https://www.emigro.online/admin/screening#${leadId}`,
    ].join("\n")
  );
  return true;
}

/**
 * One-shot outbound ask, called by the hourly cron. Sends only leads whose
 * lead_packet.partner_consent_outreach.status === "approved"; claims the row ("sending") before
 * sending so overlapping runs cannot send twice.
 */
export async function sendApprovedPartnerConsentAsks(): Promise<{ sent: number; failed: number }> {
  const supabase = createAdminClient();
  const { data: leads, error } = await supabase
    .from("emigro_manual_leads")
    .select("id, lead_packet")
    .contains("lead_packet", { partner_consent_outreach: { status: "approved" } })
    .limit(5);
  if (error || !leads) return { sent: 0, failed: 0 };

  let sent = 0;
  let failed = 0;
  for (const lead of leads) {
    const packet = (lead.lead_packet ?? {}) as Record<string, unknown>;
    const outreach = (packet.partner_consent_outreach ?? {}) as Outreach;
    const tg = packet.telegram as { chat_id?: number; user_id?: number } | undefined;
    const chatId = tg?.chat_id ?? tg?.user_id;
    if (!outreach.text || !chatId) continue;

    const claimPacket = {
      ...packet,
      partner_consent_outreach: { ...outreach, status: "sending", sending_at: new Date().toISOString() },
    };
    const { data: claimed } = await supabase
      .from("emigro_manual_leads")
      .update({ lead_packet: claimPacket })
      .eq("id", lead.id)
      .contains("lead_packet", { partner_consent_outreach: { status: "approved" } })
      .select("id");
    if (!claimed?.length) continue;

    const result = await sendStatsBotMessage(chatId, outreach.text, {
      parseMode: null,
      replyMarkup: inlineRows([
        [
          { text: "Да, передайте", callback_data: `pc:yes:${lead.id}` },
          { text: "Нет, спасибо", callback_data: `pc:no:${lead.id}` },
        ],
      ]),
    });

    const done: Outreach = result.success
      ? { ...outreach, status: "sent", sent_at: new Date().toISOString(), message_id: result.messageId }
      : { ...outreach, status: "failed", error: result.error };
    // Re-read: the person may already have pressed a button while we were sending.
    const { data: fresh } = await supabase.from("emigro_manual_leads").select("lead_packet").eq("id", lead.id).maybeSingle();
    const freshPacket = ((fresh?.lead_packet ?? claimPacket) as Record<string, unknown>);
    await supabase
      .from("emigro_manual_leads")
      .update({ lead_packet: { ...freshPacket, partner_consent_outreach: done } })
      .eq("id", lead.id);
    if (result.success) sent++;
    else failed++;
  }
  return { sent, failed };
}
