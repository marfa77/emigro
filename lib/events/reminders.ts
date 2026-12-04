import { createAdminClient } from "@/lib/admin/supabase";
import { formatEventWhen } from "@/lib/events/calendar-types";
import { PORTUGAL_HUB_HOST } from "@/lib/satellite/portugal";
import { sendEbotMessage } from "@/lib/telegram/ebot";
import { escapeTelegramHtml } from "@/lib/news/story-lightning";

export type ReminderKind = "eve" | "soon";

type DueEvent = {
  slug: string;
  title: string;
  start_at: string;
  end_at: string | null;
  location: string | null;
  city: string | null;
};

function lisbonYmd(date: Date): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Lisbon",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

function lisbonHour(date: Date): number {
  const part = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Lisbon",
    hour: "2-digit",
    hourCycle: "h23",
  })
    .formatToParts(date)
    .find((item) => item.type === "hour");
  return Number(part?.value ?? "0");
}

function lisbonClock(date: Date): string {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Lisbon",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(date);
}

/** Tomorrow's calendar date in Lisbon, not now+24h (that drifts across midnight). */
export function lisbonTomorrow(now: Date): string {
  const [year, month, day] = lisbonYmd(now).split("-").map(Number);
  return new Date(Date.UTC(year!, month! - 1, day! + 1)).toISOString().slice(0, 10);
}

function dateOnly(start: Date): boolean {
  const clock = lisbonClock(start);
  return clock.startsWith("00:00") || clock.startsWith("23:59");
}

/**
 * Eve: the evening before, 18:00–20:00 Lisbon.
 * Soon: a timed event starting in the next couple of hours.
 * The sent-row stops a second message inside the same window.
 */
export function dueReminderKinds(now: Date, startIso: string): ReminderKind[] {
  const start = new Date(startIso);
  const hours = (start.getTime() - now.getTime()) / 3_600_000;
  if (!Number.isFinite(hours) || hours <= 0) return [];
  const kinds: ReminderKind[] = [];
  const hour = lisbonHour(now);
  if (lisbonYmd(start) === lisbonTomorrow(now) && hour >= 18 && hour <= 20) kinds.push("eve");
  if (!dateOnly(start) && hours > 0.25 && hours <= 2.75) kinds.push("soon");
  return kinds;
}

function reminderText(event: DueEvent, kind: ReminderKind, interest: "going" | "saved"): string {
  const when = formatEventWhen(event.start_at, event.end_at);
  const place = [event.location, event.city].filter((part, index, all) => part && all.indexOf(part) === index).join(" · ");
  const lines = [
    kind === "soon" ? "Через пару часов" : "Завтра",
    `<b>${escapeTelegramHtml(event.title)}</b>`,
    escapeTelegramHtml(when),
  ];
  if (place) lines.push(escapeTelegramHtml(place));
  lines.push("", interest === "going" ? "Вы идёте." : "У вас в избранном.");
  return lines.join("\n");
}

function eventUrl(slug: string): string {
  return `https://${PORTUGAL_HUB_HOST}/calendar/${slug}?app=1`;
}

export async function sendEventReminders(now = new Date()): Promise<{ events: number; sent: number; skipped: number }> {
  const db = createAdminClient();
  const until = new Date(now.getTime() + 36 * 3_600_000).toISOString();
  const { data, error } = await db
    .from("outdoor_events")
    .select("slug,title,start_at,end_at,location,city")
    .eq("country", "PT")
    .gt("start_at", now.toISOString())
    .lte("start_at", until);
  if (error) throw new Error(error.message);

  const due = ((data ?? []) as DueEvent[])
    .map((event) => ({ event, kinds: dueReminderKinds(now, event.start_at) }))
    .filter((item) => item.kinds.length > 0);
  if (!due.length) return { events: 0, sent: 0, skipped: 0 };

  const slugs = due.map((item) => item.event.slug);
  const [goingRes, savedRes, sentRes] = await Promise.all([
    db.from("event_going").select("event_slug,tg_user_id").in("event_slug", slugs),
    db.from("event_saved").select("event_slug,tg_user_id").in("event_slug", slugs),
    db.from("event_reminders").select("event_slug,tg_user_id,kind").in("event_slug", slugs),
  ]);
  if (goingRes.error) throw new Error(goingRes.error.message);
  if (savedRes.error) throw new Error(savedRes.error.message);
  if (sentRes.error) throw new Error(sentRes.error.message);

  const interest = new Map<string, "going" | "saved">();
  for (const row of savedRes.data ?? []) interest.set(`${row.event_slug}:${row.tg_user_id}`, "saved");
  for (const row of goingRes.data ?? []) interest.set(`${row.event_slug}:${row.tg_user_id}`, "going");
  const already = new Set((sentRes.data ?? []).map((row) => `${row.event_slug}:${row.tg_user_id}:${row.kind}`));

  let sent = 0;
  let skipped = 0;
  for (const item of due) {
    for (const [key, why] of interest) {
      if (!key.startsWith(`${item.event.slug}:`)) continue;
      const tgUserId = Number(key.slice(item.event.slug.length + 1));
      if (!Number.isFinite(tgUserId)) continue;
      for (const kind of item.kinds) {
        const mark = `${item.event.slug}:${tgUserId}:${kind}`;
        if (already.has(mark)) continue;
        const result = await sendEbotMessage(tgUserId, reminderText(item.event, kind, why), {
          inline_keyboard: [[{ text: "Открыть", web_app: { url: eventUrl(item.event.slug) } }]],
        });
        if (!result.success && !result.permanent) {
          skipped++;
          continue;
        }
        const { error: insertError } = await db.from("event_reminders").insert({
          event_slug: item.event.slug,
          tg_user_id: tgUserId,
          kind,
        });
        if (insertError && !/duplicate/i.test(insertError.message)) {
          console.warn("[event-reminders] mark failed:", insertError.message);
        }
        already.add(mark);
        if (result.success) sent++;
        else skipped++;
      }
    }
  }
  return { events: due.length, sent, skipped };
}
