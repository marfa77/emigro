"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { EventPicture, eventPhoto } from "@/components/satellite/EventPicture";
import { EventSaveButton, savedEventSlugs } from "@/components/satellite/EventSaveButton";
import { EventTypeIcon } from "@/components/satellite/EventTypeIcon";
import { Languages } from "lucide-react";
import { langLabel } from "@/lib/events/lang";
import {
  eventKind,
  formatClock,
  lisbonDay,
  tagLabel,
  venueName,
  type CalendarEvent,
} from "@/lib/events/calendar-types";

export type CalendarSection = {
  id: string;
  kicker?: string;
  events: CalendarEvent[];
};

export function CalendarBoard({
  sections,
  savedPool,
  pathPrefix,
  today,
}: {
  sections: CalendarSection[];
  savedPool: CalendarEvent[];
  pathPrefix: string;
  today: string;
}) {
  const [onlySaved, setOnlySaved] = useState(false);
  const [saved, setSaved] = useState<string[]>([]);

  useEffect(() => {
    const sync = () => setSaved(savedEventSlugs());
    sync();
    window.addEventListener("emigro-pt-saves", sync);
    return () => window.removeEventListener("emigro-pt-saves", sync);
  }, []);

  const savedEvents = savedPool.filter((event) => saved.includes(event.slug));
  const visible = onlySaved
    ? [{ id: "saved", kicker: "Сохранённые", events: savedEvents }]
    : sections.filter((section) => section.events.length > 0);
  const empty = visible.every((section) => section.events.length === 0);

  return (
    <div>
      <div className="flex items-center justify-between gap-3 border-b border-granite-100 pb-3">
        <p className="text-sm text-granite-500">
          {saved.length ? `Сохранено на этом устройстве: ${saved.length}` : "Сердечко сохраняет событие на этом устройстве"}
        </p>
        <button
          type="button"
          aria-pressed={onlySaved}
          onClick={() => setOnlySaved((value) => !value)}
          className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-full px-4 text-sm font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-azulejo-600 ${
            onlySaved ? "bg-rose-600 text-white" : "bg-granite-50 text-granite-700 hover:bg-granite-100"
          }`}
        >
          Мои{saved.length ? ` ${saved.length}` : ""}
        </button>
      </div>
      {empty ? (
        <p className="py-10 text-granite-500">
          {onlySaved
            ? "Здесь пока пусто. Нажмите сердечко у события, и оно появится в этом списке."
            : "На эти дни событий нет. Откройте все даты или уберите фильтр."}
        </p>
      ) : null}
      {visible.map((section) => (
        <DayGroups key={section.id} section={section} pathPrefix={pathPrefix} today={today} />
      ))}
    </div>
  );
}

function dayParts(iso: string) {
  const date = new Date(iso);
  const fmt = (options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat("ru-RU", { timeZone: "Europe/Lisbon", ...options }).format(date);
  return { day: fmt({ day: "numeric" }), weekday: fmt({ weekday: "long" }), month: fmt({ day: "numeric", month: "long" }).replace(/^\d+\s*/, "") };
}

function DayGroups({ section, pathPrefix, today }: { section: CalendarSection; pathPrefix: string; today: string }) {
  const groups = new Map<string, CalendarEvent[]>();
  for (const event of section.events) {
    const day = lisbonDay(event.start_at);
    groups.set(day, [...(groups.get(day) ?? []), event]);
  }
  return (
    <div className="mt-10 first:mt-6">
      {section.kicker ? (
        <h2 className="font-cal-display text-2xl font-medium text-granite-900 sm:text-[28px]">{section.kicker}</h2>
      ) : null}
      {[...groups.entries()].map(([day, items]) => {
        const parts = dayParts(items[0]!.start_at);
        const isToday = day === today;
        const timed = items.filter((event) => formatClock(event.start_at, event.end_at));
        const open = items.filter((event) => !formatClock(event.start_at, event.end_at));
        return (
          <section key={day} id={`d-${day}`} className="mt-6 scroll-mt-28">
            <h3 className="sticky top-0 z-10 -mx-4 flex items-baseline gap-3 bg-slate-50/95 px-4 py-2 backdrop-blur supports-[backdrop-filter]:bg-slate-50/80">
              <span className={`font-cal-display text-3xl font-bold tabular-nums leading-none ${isToday ? "text-eletrico-600" : "text-azulejo-600"}`}>
                {parts.day}
              </span>
              <span className="text-base font-semibold capitalize text-granite-900">{parts.weekday}</span>
              <span className="text-sm text-granite-500">{parts.month}</span>
              {isToday ? (
                <span className="ml-auto rounded-full bg-eletrico-400 px-2.5 py-0.5 text-xs font-semibold text-granite-900">сегодня</span>
              ) : (
                <span className="ml-auto text-sm text-granite-500">{items.length}</span>
              )}
            </h3>
            <ul className="divide-y divide-granite-100">
              {[...timed, ...open].map((event) => (
                <EventRow key={event.slug} event={event} href={`${pathPrefix}/${event.slug}`} />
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

export function EventRow({ event, href }: { event: CalendarEvent; href: string }) {
  const clock = formatClock(event.start_at, event.end_at);
  const [start, end] = clock ? clock.split("–") : [null, null];
  const kind = eventKind(event);
  return (
    <li className="relative flex items-start gap-3 py-4 sm:gap-4">
      <div className="w-14 shrink-0 pt-0.5 sm:w-16">
        {start ? (
          <>
            <span className="block font-cal-display text-lg font-medium tabular-nums leading-none text-granite-900">{start}</span>
            {end ? <span className="mt-1 block text-xs tabular-nums text-granite-500">до {end}</span> : null}
          </>
        ) : (
          <span className="block text-sm leading-tight text-granite-500">весь день</span>
        )}
      </div>
      <EventPicture src={eventPhoto(event)} className="hidden h-[72px] w-24 shrink-0 overflow-hidden rounded-xl bg-granite-50 sm:block" />
      <div className="min-w-0 flex-1">
        <Link
          href={href}
          className="block break-words text-[17px] font-semibold leading-snug text-granite-900 after:absolute after:inset-0 after:content-[''] hover:text-azulejo-600 focus-visible:outline-none focus-visible:after:rounded-xl focus-visible:after:outline focus-visible:after:outline-2 focus-visible:after:outline-azulejo-600"
        >
          {event.title}
        </Link>
        <p className="mt-1 truncate text-sm text-granite-500">{venueName(event)}</p>
        <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px]">
          <span className="inline-flex items-center text-granite-700">
            <EventTypeIcon type={kind} size="inline" />
            {tagLabel(kind)}
          </span>
          {event.price_label ? (
            <span
              className={
                isFree(event.price_label)
                  ? "rounded-full bg-azulejo-50 px-2 py-0.5 font-medium text-azulejo-700"
                  : "text-granite-700"
              }
            >
              {event.price_label}
            </span>
          ) : null}
          {langLabel(event.lang) ? (
            <span className="inline-flex items-center gap-1 text-granite-700">
              <Languages size={13} aria-hidden className="text-granite-500" />
              {langLabel(event.lang)}
            </span>
          ) : null}
        </p>
      </div>
      <div className="relative z-10">
        <EventSaveButton slug={event.slug} variant="icon" />
      </div>
    </li>
  );
}
