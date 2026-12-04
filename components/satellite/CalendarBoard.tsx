"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useCalendarCopy, useCalendarLang } from "@/components/satellite/CalendarLocale";
import { EventPicture, eventPhoto } from "@/components/satellite/EventPicture";
import { EventInviteButton } from "@/components/satellite/EventInviteButton";
import { EventSaveButton, savedEventSlugs } from "@/components/satellite/EventSaveButton";
import { eventInviteText } from "@/lib/events/event-invite";
import { intlLocale, spokenLang, tagLabelFor } from "@/lib/events/calendar-locale";
import {
  eventKind,
  formatClock,
  lisbonDay,
  themeDot,
  venueName,
  type CalendarEvent,
} from "@/lib/events/calendar-types";

export type CalendarSection = {
  id: string;
  kicker?: string;
  eventSlugs: string[];
};

export function CalendarBoard({
  sections,
  catalog,
  pathPrefix,
  today,
  compact = false,
}: {
  sections: CalendarSection[];
  /** Single event list for rows + saved filter (avoids duplicating payloads in savedPool). */
  catalog: CalendarEvent[];
  pathPrefix: string;
  today: string;
  compact?: boolean;
}) {
  const lang = useCalendarLang();
  const copy = useCalendarCopy();
  const [onlySaved, setOnlySaved] = useState(false);
  const [saved, setSaved] = useState<string[]>([]);
  const [titles, setTitles] = useState<Record<string, string>>({});

  useEffect(() => {
    const sync = () => setSaved(savedEventSlugs());
    sync();
    window.addEventListener("emigro-pt-saves", sync);
    return () => window.removeEventListener("emigro-pt-saves", sync);
  }, []);

  const bySlug = useMemo(() => new Map(catalog.map((event) => [event.slug, event])), [catalog]);

  const slugKey = sections.map((section) => section.eventSlugs.join(",")).join("|");
  useEffect(() => {
    if (lang !== "en" && lang !== "pt") {
      setTitles({});
      return;
    }
    const slugs = slugKey.split(/[|,]/).filter(Boolean);
    if (!slugs.length) return;
    let alive = true;
    fetch("/api/v1/events/i18n", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ lang, slugs }),
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { titles?: Record<string, { title: string }> } | null) => {
        if (!alive || !data?.titles) return;
        const next: Record<string, string> = {};
        for (const [slug, text] of Object.entries(data.titles)) next[slug] = text.title;
        setTitles(next);
      })
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, [lang, slugKey]);

  const savedEvents = catalog.filter((event) => saved.includes(event.slug));
  const visible = onlySaved
    ? [{ id: "saved", kicker: copy.savedKicker, eventSlugs: savedEvents.map((event) => event.slug) }]
    : sections.filter((section) => section.eventSlugs.length > 0);
  const empty = visible.every((section) => section.eventSlugs.length === 0);

  return (
    <div>
      <div className="flex items-center justify-between gap-3">
        {compact ? <span /> : (
          <p className="min-w-0 truncate text-[13px] text-[#8E8E93]">
            {saved.length ? copy.savedOnDevice(saved.length) : copy.heartHint}
          </p>
        )}
        <button
          type="button"
          aria-pressed={onlySaved}
          onClick={() => setOnlySaved((value) => !value)}
          className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-full px-3.5 text-[15px] font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#007AFF] ${
            onlySaved ? "bg-[#FF3B30] text-white" : "bg-white text-black shadow-[0_1px_2px_rgba(0,0,0,0.04)]"
          }`}
        >
          {copy.mine}{saved.length ? ` ${saved.length}` : ""}
        </button>
      </div>
      {empty ? (
        <p className="py-10 text-[17px] text-[#8E8E93]">
          {onlySaved ? copy.emptySaved : copy.emptyDays}
        </p>
      ) : null}
      {visible.map((section) => (
        <DayGroups
          key={section.id}
          section={section}
          events={section.eventSlugs.map((slug) => bySlug.get(slug)).filter((event): event is CalendarEvent => !!event)}
          pathPrefix={pathPrefix}
          today={today}
          titles={titles}
          compact={compact}
          langQuery={lang}
        />
      ))}
    </div>
  );
}

function dayParts(iso: string, locale: string) {
  const date = new Date(iso);
  const fmt = (options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(locale, { timeZone: "Europe/Lisbon", ...options }).format(date);
  return { day: fmt({ day: "numeric" }), weekday: fmt({ weekday: "long" }), month: fmt({ day: "numeric", month: "long" }).replace(/^\d+\s*/, "") };
}

function DayGroups({
  section,
  events,
  pathPrefix,
  today,
  titles,
  compact,
  langQuery,
}: {
  section: CalendarSection;
  events: CalendarEvent[];
  pathPrefix: string;
  today: string;
  titles: Record<string, string>;
  compact: boolean;
  langQuery: string;
}) {
  const lang = useCalendarLang();
  const copy = useCalendarCopy();
  const groups = new Map<string, CalendarEvent[]>();
  for (const event of events) {
    const day = lisbonDay(event.start_at);
    groups.set(day, [...(groups.get(day) ?? []), event]);
  }
  return (
    <div className="mt-7 first:mt-5">
      {section.kicker ? (
        <h2 className="px-1 text-[22px] font-bold tracking-tight text-black">{section.kicker}</h2>
      ) : null}
      {[...groups.entries()].map(([day, items]) => {
        const parts = dayParts(items[0]!.start_at, intlLocale(lang));
        const isToday = day === today;
        const timed = items.filter((event) => formatClock(event.start_at, event.end_at));
        const open = items.filter((event) => !formatClock(event.start_at, event.end_at));
        return (
          <section key={day} id={`d-${day}`} className="mt-4 scroll-mt-24">
            <h3 className="sticky top-0 z-10 -mx-4 flex items-baseline gap-2 bg-[#F2F2F7]/90 px-5 py-2 backdrop-blur">
              <span className={`text-[22px] font-bold tabular-nums leading-none ${isToday ? "text-[#FF3B30]" : "text-black"}`}>
                {parts.day}
              </span>
              <span className="text-[15px] capitalize text-[#8E8E93]">{parts.weekday}</span>
              <span className="text-[13px] text-[#8E8E93]">{parts.month}</span>
              {isToday ? (
                <span className="ml-auto text-[13px] font-semibold text-[#FF3B30]">{copy.today}</span>
              ) : (
                <span className="ml-auto text-[13px] tabular-nums text-[#8E8E93]">{items.length}</span>
              )}
            </h3>
            <ul className="overflow-hidden rounded-[20px] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
              {[...timed, ...open].map((event) => (
                <EventRow
                  key={event.slug}
                  event={event}
                  href={compact ? `${pathPrefix}/${event.slug}?app=1&lang=${langQuery}` : `${pathPrefix}/${event.slug}`}
                  title={titles[event.slug]}
                  showInvite={!compact}
                />
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}

function isFree(price: string | null): boolean {
  return !!price && /бесплатно|free|grátis|gratuito/i.test(price);
}

export function EventRow({ event, href, title, showInvite = true }: { event: CalendarEvent; href: string; title?: string; showInvite?: boolean }) {
  const lang = useCalendarLang();
  const copy = useCalendarCopy();
  const clock = formatClock(event.start_at, event.end_at);
  const [start, end] = clock ? clock.split("–") : [null, null];
  const kind = eventKind(event);
  return (
    <li className="relative flex items-center gap-3 border-b border-black/[0.06] px-3 py-2.5 last:border-b-0">
      <div className="w-12 shrink-0 text-right">
        {start ? (
          <>
            <span className="block text-[13px] font-medium tabular-nums leading-none text-[#8E8E93]">{start}</span>
            {end ? <span className="mt-1 block text-[11px] tabular-nums text-[#C7C7CC]">{copy.until} {end}</span> : null}
          </>
        ) : (
          <span className="block text-[12px] leading-tight text-[#8E8E93]">{copy.allDay}</span>
        )}
      </div>
      <span className={`h-11 w-1 shrink-0 rounded-full ${themeDot(kind)}`} aria-hidden />
      <EventPicture src={eventPhoto(event)} className="hidden h-14 w-14 shrink-0 overflow-hidden rounded-[12px] bg-[#E5E5EA] sm:block" />
      <div className="min-w-0 flex-1 py-0.5">
        <Link
          href={href}
          className="block break-words text-[17px] font-semibold leading-snug tracking-tight text-black after:absolute after:inset-0 after:content-[''] focus-visible:outline-none focus-visible:after:outline focus-visible:after:outline-2 focus-visible:after:outline-[#007AFF]"
        >
          {title || event.title}
        </Link>
        <p className="mt-0.5 truncate text-[13px] text-[#8E8E93]">
          {venueName(event)}
          {event.price_label ? ` · ${event.price_label}` : ""}
          {spokenLang(event.lang, lang) ? ` · ${spokenLang(event.lang, lang)}` : ""}
        </p>
        <p className="sr-only">
          {tagLabelFor(kind, lang)}
          {isFree(event.price_label) ? `, ${copy.free}` : ""}
        </p>
      </div>
      <div className="relative z-10 flex flex-col">
        {showInvite ? <EventInviteButton slug={event.slug} title={title || event.title} text={eventInviteText(event)} variant="icon" /> : null}
        <EventSaveButton slug={event.slug} variant="icon" />
      </div>
    </li>
  );
}
