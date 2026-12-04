import { createAdminClient } from "@/lib/admin/supabase";
import { formatEventWhen } from "@/lib/events/calendar-types";
import { intlLocale, parseCalendarLang, type CalendarLang } from "@/lib/events/calendar-locale";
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

const REMINDER_COPY: Record<CalendarLang, { soon: string; eve: string; going: string; saved: string; open: string }> = {
  ru: { soon: "Через пару часов", eve: "Завтра", going: "Вы идёте.", saved: "У вас в избранном.", open: "Открыть" },
  en: { soon: "In a couple of hours", eve: "Tomorrow", going: "You're going.", saved: "Saved in your list.", open: "Open" },
  pt: { soon: "Daqui a umas horas", eve: "Amanhã", going: "Vai.", saved: "Está nos favoritos.", open: "Abrir" },
  orig: { soon: "In a couple of hours", eve: "Tomorrow", going: "You're going.", saved: "Saved in your list.", open: "Open" },
};

function whenLine(startIso: string, endIso: string | null, lang: CalendarLang): string {
  if (lang === "ru") return formatEventWhen(startIso, endIso);
  const start = new Date(startIso);
  if (!Number.isFinite(start.getTime())) return startIso;
  const day = new Intl.DateTimeFormat(intlLocale(lang), {
    timeZone: "Europe/Lisbon",
    weekday: "short",
    day: "numeric",
    month: "short",
  }).format(start);
  const clock = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Lisbon",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(start);
  if ((clock === "00:00" || clock === "23:59") && !endIso) return day;
  return `${day}, ${clock}`;
}

function reminderText(event: DueEvent, kind: ReminderKind, interest: "going" | "saved", lang: CalendarLang, title: string): string {
  const copy = REMINDER_COPY[lang];
  const place = [event.location, event.city].filter((part, index, all) => part && all.indexOf(part) === index).join(" · ");
  const lines = [
    kind === "soon" ? copy.soon : copy.eve,
    `<b>${escapeTelegramHtml(title)}</b>`,
    escapeTelegramHtml(whenLine(event.start_at, event.end_at, lang)),
  ];
  if (place) lines.push(escapeTelegramHtml(place));
  lines.push("", interest === "going" ? copy.going : copy.saved);
  return lines.join("\n");
}

function eventUrl(slug: string, lang: CalendarLang): string {
  return `https://${PORTUGAL_HUB_HOST}/calendar/${slug}?app=1&lang=${lang}`;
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
  const userIds = [...new Set([...interest.keys()].map((key) => Number(key.slice(key.lastIndexOf(":") + 1))).filter((id) => Number.isFinite(id)))];
  const [langRes, textRes] = userIds.length
    ? await Promise.all([
        db.from("calendar_user_lang").select("tg_user_id,lang").in("tg_user_id", userIds),
        db.from("event_i18n").select("event_slug,lang,title").in("event_slug", slugs),
      ])
    : [{ error: null, data: [] }, { error: null, data: [] }];
  const langByUser = new Map<number, CalendarLang>();
  if (!langRes.error) {
    for (const row of langRes.data ?? []) {
      const lang = parseCalendarLang(row.lang);
      if (lang) langByUser.set(Number(row.tg_user_id), lang);
    }
  }
  const titleBySlug = new Map<string, string>();
  if (!textRes.error) {
    for (const row of textRes.data ?? []) {
      if (row.lang === "en" || row.lang === "pt") titleBySlug.set(`${row.lang}:${row.event_slug}`, row.title);
    }
  }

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
        const lang = langByUser.get(tgUserId) || "ru";
        const title = (lang === "en" || lang === "pt" ? titleBySlug.get(`${lang}:${item.event.slug}`) : null) || item.event.title;
        const result = await sendEbotMessage(tgUserId, reminderText(item.event, kind, why, lang, title), {
          inline_keyboard: [[{ text: REMINDER_COPY[lang].open, web_app: { url: eventUrl(item.event.slug, lang) } }]],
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
