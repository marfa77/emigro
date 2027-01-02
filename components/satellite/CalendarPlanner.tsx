"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type MouseEvent, type PointerEvent } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { CalendarEventCardLink } from "@/components/satellite/CalendarEventCardLink";
import { useCalendarCopy, useCalendarLang } from "@/components/satellite/CalendarLocale";
import { EventSaveButton, savedEventSlugs } from "@/components/satellite/EventSaveButton";
import { INTENTS, type Intent, type PlannerEvent } from "@/lib/events/calendar-intents";
import { resolveEventCardTarget } from "@/lib/events/calendar-card-link";
import { intlLocale, spokenLang, type CalendarLang } from "@/lib/events/calendar-locale";

/** "" = every date, or a preset, or one ISO day. */
type When = "" | "today" | "tomorrow" | "weekend" | (string & {});

type Words = {
  all: string; today: string; tomorrow: string; weekend: string;
  topics: string; anything: string; noPortuguese: string; free: string; mine: string;
  intents: Record<Intent, string>;
  nothing: string; nothingSaved: string; reset: string; until: string; allDay: string; timeLater: string;
  prev: string; next: string; days: string; found: (n: number) => string; more: (n: number) => string;
};

function ruEvents(n: number): string {
  const a = n % 10, b = n % 100;
  return a === 1 && b !== 11 ? "событие" : a >= 2 && a <= 4 && (b < 12 || b > 14) ? "события" : "событий";
}

const RU: Words = {
  all: "Все дни", today: "Сегодня", tomorrow: "Завтра", weekend: "Выходные",
  topics: "Что интересно", anything: "Всё подряд", noPortuguese: "Можно без португальского", free: "Бесплатно", mine: "Сохранённые",
  intents: { people: "Знакомства", language: "Языковая практика", work: "Работа и IT", culture: "Культура", music: "Музыка и вечеринки", sport: "Спорт", hike: "Походы", kids: "С детьми" },
  nothing: "С такими условиями на эти дни ничего нет.", nothingSaved: "Вы ещё ничего не сохранили. Нажмите сердечко у события.",
  reset: "Показать все события", until: "до", allDay: "Весь день", timeLater: "Время уточняется", prev: "Предыдущий месяц", next: "Следующий месяц", days: "Дни",
  found: (n) => `${n} ${ruEvents(n)}`, more: (n) => `Показать ещё ${n}`,
};
const EN: Words = {
  all: "All days", today: "Today", tomorrow: "Tomorrow", weekend: "Weekend",
  topics: "What you're into", anything: "Everything", noPortuguese: "No Portuguese needed", free: "Free", mine: "Saved",
  intents: { people: "Meeting people", language: "Language practice", work: "Work and tech", culture: "Culture", music: "Music and parties", sport: "Sport", hike: "Hikes", kids: "With kids" },
  nothing: "Nothing matches on these days.", nothingSaved: "Nothing saved yet. Tap the heart on an event.",
  reset: "Show all events", until: "until", allDay: "All day", timeLater: "Time to be confirmed", prev: "Previous month", next: "Next month", days: "Days",
  found: (n) => `${n} ${n === 1 ? "event" : "events"}`, more: (n) => `Show ${n} more`,
};
const PT: Words = {
  all: "Todos os dias", today: "Hoje", tomorrow: "Amanhã", weekend: "Fim de semana",
  topics: "O que interessa", anything: "Tudo", noPortuguese: "Sem português", free: "Grátis", mine: "Guardados",
  intents: { people: "Conhecer pessoas", language: "Praticar línguas", work: "Trabalho e tech", culture: "Cultura", music: "Música e festas", sport: "Desporto", hike: "Caminhadas", kids: "Com crianças" },
  nothing: "Não há nada assim nestes dias.", nothingSaved: "Ainda não guardou nada. Toque no coração de um evento.",
  reset: "Mostrar todos", until: "até", allDay: "Todo o dia", timeLater: "Hora a confirmar", prev: "Mês anterior", next: "Mês seguinte", days: "Dias",
  found: (n) => `${n} ${n === 1 ? "evento" : "eventos"}`, more: (n) => `Mostrar mais ${n}`,
};
const WORDS: Record<CalendarLang, Words> = { ru: RU, en: EN, pt: PT, orig: EN };

const FOCUS = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-azulejo-600";
const PAGE = 30;

const noon = (iso: string) => new Date(`${iso}T12:00:00Z`);
function shift(iso: string, days: number): string {
  const date = noon(iso);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

export function CalendarPlanner({
  events,
  today,
  weekend,
  basePath,
  compact = false,
  initialWhen = "",
  initialIntent = null,
}: {
  events: PlannerEvent[];
  today: string;
  weekend: string[];
  basePath: string;
  /** Inside Telegram: one phone column, links keep the app flag. */
  compact?: boolean;
  initialWhen?: When;
  initialIntent?: Intent | null;
}) {
  const lang = useCalendarLang();
  const words = WORDS[lang];
  const [when, setWhen] = useState<When>(initialWhen);
  const [intent, setIntent] = useState<Intent | null>(initialIntent);
  const [noPortuguese, setNoPortuguese] = useState(false);
  const [free, setFree] = useState(false);
  const [mine, setMine] = useState(false);
  const [saved, setSaved] = useState<string[]>([]);
  const [limit, setLimit] = useState(PAGE);
  const [titles, setTitles] = useState<Record<string, string>>({});
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const sync = () => setSaved(savedEventSlugs());
    sync();
    window.addEventListener("emigro-pt-saves", sync);
    return () => window.removeEventListener("emigro-pt-saves", sync);
  }, []);

  useEffect(() => {
    if (lang !== "en" && lang !== "pt") return;
    let alive = true;
    fetch("/api/v1/events/i18n", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ lang, slugs: events.map((event) => event.slug) }),
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { titles?: Record<string, { title: string }> } | null) => {
        if (alive && data?.titles) setTitles(Object.fromEntries(Object.entries(data.titles).map(([slug, text]) => [slug, text.title])));
      })
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, [lang, events]);

  // The choice lives in the address, so a filtered list can be sent to a friend and survives «back».
  useEffect(() => {
    const url = new URL(window.location.href);
    for (const key of ["when", "tag", "kind"]) url.searchParams.delete(key);
    if (when) url.searchParams.set("when", when);
    if (intent) url.searchParams.set("kind", intent);
    const next = `${url.pathname}${url.search}${url.hash}`;
    if (next !== `${window.location.pathname}${window.location.search}${window.location.hash}`) {
      window.history.replaceState(window.history.state, "", next);
    }
    setLimit(PAGE);
  }, [when, intent]);

  // Channel posts link to #d-2026-12-27.
  useEffect(() => {
    const match = window.location.hash.match(/^#d-(\d{4}-\d{2}-\d{2})$/);
    if (match) setWhen(match[1]!);
  }, []);

  const onDay = useCallback(
    (event: PlannerEvent) => {
      if (!when) return true;
      if (when === "today") return event.day === today;
      if (when === "tomorrow") return event.day === shift(today, 1);
      if (when === "weekend") return weekend.includes(event.day);
      return event.day === when;
    },
    [when, today, weekend]
  );
  const fits = useCallback(
    (event: PlannerEvent) =>
      (!noPortuguese || (!!event.lang && event.lang !== "pt")) && (!free || event.free) && (!mine || saved.includes(event.slug)),
    [noPortuguese, free, mine, saved]
  );

  const base = useMemo(() => events.filter(fits), [events, fits]);
  const byTopic = useMemo(() => base.filter((event) => !intent || event.intents.includes(intent)), [base, intent]);
  const list = useMemo(() => byTopic.filter(onDay), [byTopic, onDay]);
  const dayCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const event of byTopic) counts.set(event.day, (counts.get(event.day) ?? 0) + 1);
    return counts;
  }, [byTopic]);
  const topicCounts = useMemo(() => {
    const here = base.filter(onDay);
    return Object.fromEntries(INTENTS.map((item) => [item, here.filter((event) => event.intents.includes(item)).length])) as Record<Intent, number>;
  }, [base, onDay]);
  const known = useMemo(() => INTENTS.filter((item) => events.some((event) => event.intents.includes(item))), [events]);

  const shown = list.slice(0, limit);
  const groups = useMemo(() => {
    const map = new Map<string, PlannerEvent[]>();
    for (const event of shown) map.set(event.day, [...(map.get(event.day) ?? []), event]);
    return [...map.entries()];
  }, [shown]);

  function pickDay(iso: string) {
    setWhen((current) => (current === iso ? "" : iso));
    listRef.current?.scrollIntoView({ block: "start", behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }
  function reset() {
    setWhen("");
    setIntent(null);
    setNoPortuguese(false);
    setFree(false);
    setMine(false);
  }

  const presets: Array<[When, string]> = [["", words.all], ["today", words.today], ["tomorrow", words.tomorrow], ["weekend", words.weekend]];
  const query = compact ? `?app=1&lang=${lang}` : "";
  const hasFree = events.some((event) => event.free);

  const toggles = (
    <>
      <Toggle on={noPortuguese} set={setNoPortuguese} label={words.noPortuguese} />
      {hasFree ? <Toggle on={free} set={setFree} label={words.free} /> : null}
      <Toggle on={mine} set={setMine} label={saved.length ? `${words.mine} ${saved.length}` : words.mine} />
    </>
  );

  return (
    <div className={compact ? "" : "lg:grid lg:grid-cols-[256px_minmax(0,1fr)] lg:gap-12"}>
      {/* Desktop: the month and the topics stay in view while the list scrolls. */}
      {compact ? null : (
        <aside className="hidden lg:block">
          <div className="sticky top-6 max-h-[calc(100vh-3rem)] overflow-y-auto pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <Month today={today} counts={dayCounts} selected={when} onPick={pickDay} locale={intlLocale(lang)} words={words} last={events[events.length - 1]?.day ?? today} />
            <h2 className="mt-8 text-[15px] font-semibold text-granite-900">{words.topics}</h2>
            <ul className="mt-2">
              <TopicRow label={words.anything} count={base.filter(onDay).length} active={!intent} onClick={() => setIntent(null)} />
              {known.map((item) => (
                <TopicRow key={item} label={words.intents[item]} count={topicCounts[item]} active={intent === item} onClick={() => setIntent(intent === item ? null : item)} />
              ))}
            </ul>
            <div className="mt-6 flex flex-col items-start gap-2">{toggles}</div>
          </div>
        </aside>
      )}

      <div ref={listRef} className="min-w-0 scroll-mt-4">
        {/* Phones: a strip of days, then topics. */}
        <div className={compact ? "" : "lg:hidden"}>
          <DayStrip today={today} counts={dayCounts} selected={when} onPick={pickDay} locale={intlLocale(lang)} label={words.days} />
        </div>

        <div className={`flex flex-wrap items-center justify-between gap-x-6 gap-y-3 ${compact ? "mt-4" : "mt-5 lg:mt-0"}`}>
          <div role="group" aria-label={words.days} className="flex sm:gap-1">
            {presets.map(([value, label]) => (
              <button
                key={value || "all"}
                type="button"
                aria-pressed={when === value}
                onClick={() => setWhen(value)}
                className={`min-h-[40px] whitespace-nowrap rounded-full px-3 text-[14px] font-semibold transition-colors sm:px-3.5 sm:text-[15px] ${FOCUS} ${
                  when === value ? "bg-granite-900 text-white" : "text-granite-700 hover:bg-granite-100"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          <p aria-live="polite" className="hidden text-[15px] tabular-nums text-granite-500 lg:block">{words.found(list.length)}</p>
        </div>

        <div className={`-mx-4 mt-3 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${compact ? "" : "lg:hidden"}`}>
          {known.map((item) =>
            topicCounts[item] || intent === item ? (
              <button
                key={item}
                type="button"
                aria-pressed={intent === item}
                onClick={() => setIntent(intent === item ? null : item)}
                className={`min-h-[40px] shrink-0 rounded-full border px-3.5 text-[15px] font-medium transition-colors ${FOCUS} ${
                  intent === item ? "border-azulejo-600 bg-azulejo-600 text-white" : "border-granite-300 bg-white text-granite-900"
                }`}
              >
                {words.intents[item]} <span className={`tabular-nums ${intent === item ? "text-white/70" : "text-granite-500"}`}>{topicCounts[item]}</span>
              </button>
            ) : null
          )}
          {toggles}
        </div>

        {groups.length ? (
          <div className="mt-2 lg:mt-4">
            {groups.map(([day, items]) => (
              <DayBlock key={day} day={day} items={items} today={today} words={words} titles={titles} basePath={basePath} query={query} compact={compact} />
            ))}
            {list.length > limit ? (
              <button
                type="button"
                onClick={() => setLimit((value) => value + PAGE)}
                className={`mt-8 min-h-[48px] w-full rounded-full border border-granite-300 bg-white px-6 text-[16px] font-semibold text-granite-900 hover:border-granite-900 sm:w-auto ${FOCUS}`}
              >
                {words.more(Math.min(PAGE, list.length - limit))}
              </button>
            ) : null}
          </div>
        ) : (
          <div className="py-14">
            <p className="max-w-md text-[17px] leading-relaxed text-granite-700">{mine && !saved.length ? words.nothingSaved : words.nothing}</p>
            <button type="button" onClick={reset} className={`mt-4 min-h-[44px] rounded-full bg-granite-900 px-5 text-[15px] font-semibold text-white ${FOCUS}`}>
              {words.reset}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function Toggle({ on, set, label }: { on: boolean; set: (value: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={() => set(!on)}
      className={`min-h-[40px] shrink-0 rounded-full border px-3.5 text-[15px] font-medium transition-colors ${FOCUS} ${
        on ? "border-azulejo-600 bg-azulejo-50 text-azulejo-700" : "border-granite-300 bg-white text-granite-900 hover:border-granite-500"
      }`}
    >
      {label}
    </button>
  );
}

function TopicRow({ label, count, active, onClick }: { label: string; count: number; active: boolean; onClick: () => void }) {
  return (
    <li>
      <button
        type="button"
        aria-pressed={active}
        disabled={!count && !active}
        onClick={onClick}
        className={`flex min-h-[38px] w-full items-center justify-between rounded-lg px-3 text-left text-[15px] transition-colors ${FOCUS} ${
          active ? "bg-azulejo-50 font-semibold text-azulejo-700" : count ? "text-granite-900 hover:bg-granite-50" : "text-granite-300"
        }`}
      >
        {label}
        <span className={`tabular-nums ${active ? "text-azulejo-600" : count ? "text-granite-500" : ""}`}>{count}</span>
      </button>
    </li>
  );
}

function dayName(iso: string, locale: string, options: Intl.DateTimeFormatOptions): string {
  return new Intl.DateTimeFormat(locale, { timeZone: "UTC", ...options }).format(noon(iso));
}

function Month({
  today, counts, selected, onPick, locale, words, last,
}: {
  today: string; counts: Map<string, number>; selected: string; onPick: (iso: string) => void; locale: string; words: Words; last: string;
}) {
  const [offset, setOffset] = useState(0);
  const first = noon(`${today.slice(0, 7)}-01`);
  first.setUTCMonth(first.getUTCMonth() + offset);
  const month = first.toISOString().slice(0, 7);
  const lead = (first.getUTCDay() + 6) % 7;
  const size = new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + 1, 0)).getUTCDate();
  const week = Array.from({ length: 7 }, (_, i) => dayName(shift("2026-12-21", i), locale, { weekday: "short" }));
  const arrow = `grid h-9 w-9 place-items-center rounded-full text-granite-700 hover:bg-granite-50 disabled:text-granite-300 disabled:hover:bg-transparent ${FOCUS}`;
  return (
    <div>
      <div className="flex items-center justify-between">
        <p className="text-[17px] font-semibold text-granite-900 first-letter:uppercase">{dayName(`${month}-01`, locale, { month: "long" })}</p>
        <div className="flex">
          <button type="button" aria-label={words.prev} disabled={offset === 0} onClick={() => setOffset(offset - 1)} className={arrow}><ChevronLeft size={18} aria-hidden /></button>
          <button type="button" aria-label={words.next} disabled={month >= last.slice(0, 7)} onClick={() => setOffset(offset + 1)} className={arrow}><ChevronRight size={18} aria-hidden /></button>
        </div>
      </div>
      <div className="mt-2 grid grid-cols-7 text-center">
        {week.map((name) => <span key={name} className="pb-1 text-[12px] text-granite-500">{name}</span>)}
        {Array.from({ length: lead }, (_, i) => <span key={`x${i}`} />)}
        {Array.from({ length: size }, (_, i) => {
          const iso = `${month}-${String(i + 1).padStart(2, "0")}`;
          const count = counts.get(iso) ?? 0;
          return (
            <button
              key={iso}
              type="button"
              disabled={!count}
              aria-pressed={selected === iso}
              aria-label={`${dayName(iso, locale, { day: "numeric", month: "long" })}: ${words.found(count)}`}
              onClick={() => onPick(iso)}
              className={`mx-auto grid h-9 w-9 place-items-center rounded-full text-[15px] tabular-nums transition-colors ${FOCUS} ${
                selected === iso
                  ? "bg-azulejo-600 font-semibold text-white"
                  : iso === today
                    ? "bg-eletrico-400 font-semibold text-granite-900"
                    : count
                      ? "font-semibold text-granite-900 hover:bg-azulejo-50"
                      : "text-granite-300"
              }`}
            >
              {i + 1}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function DayStrip({
  today, counts, selected, onPick, locale, label,
}: {
  today: string; counts: Map<string, number>; selected: string; onPick: (iso: string) => void; locale: string; label: string;
}) {
  const days = Array.from({ length: 42 }, (_, i) => shift(today, i));
  return (
    <div role="group" aria-label={label} className="-mx-4 flex gap-1 overflow-x-auto px-4 pb-1 pt-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      {days.map((iso, index) => {
        const count = counts.get(iso) ?? 0;
        const on = selected === iso;
        return (
          <button
            key={iso}
            type="button"
            disabled={!count}
            aria-pressed={on}
            onClick={() => onPick(iso)}
            className={`relative flex h-[60px] w-[46px] shrink-0 flex-col items-center justify-center rounded-2xl ${FOCUS} ${
              on ? "bg-azulejo-600 text-white" : iso === today ? "bg-eletrico-400 text-granite-900" : count ? "text-granite-900" : "text-granite-300"
            }`}
          >
            {index === 0 || iso.endsWith("-01") ? (
              <span className="absolute -top-5 left-1 whitespace-nowrap text-[13px] font-medium text-granite-500 first-letter:uppercase">{dayName(iso, locale, { month: "long" })}</span>
            ) : null}
            <span className={`text-[12px] ${on || iso === today || !count ? "" : "text-granite-500"}`}>{dayName(iso, locale, { weekday: "short" })}</span>
            <span className="text-[19px] font-semibold tabular-nums leading-tight">{Number(iso.slice(-2))}</span>
          </button>
        );
      })}
    </div>
  );
}

function DayBlock({
  day, items, today, words, titles, basePath, query, compact,
}: {
  day: string; items: PlannerEvent[]; today: string; words: Words; titles: Record<string, string>; basePath: string; query: string; compact: boolean;
}) {
  const lang = useCalendarLang();
  const locale = intlLocale(lang);
  const near = day === today ? words.today : day === shift(today, 1) ? words.tomorrow : null;
  const month = dayName(day, locale, { day: "numeric", month: "long" }).replace(/^\d+\s*(?:de\s+)?/, "");
  return (
    <section id={`d-${day}`} className={`scroll-mt-4 pt-8 first:pt-5 ${compact ? "" : "lg:grid lg:grid-cols-[112px_minmax(0,1fr)] lg:gap-6 lg:pt-10 lg:first:pt-6"}`}>
      <h2 className={`flex items-baseline gap-2.5 ${compact ? "" : "lg:sticky lg:top-6 lg:block lg:self-start"}`}>
        <span className={`font-cal-display text-[40px] font-medium leading-none tracking-tight text-granite-900 ${compact ? "" : "lg:block lg:text-[56px]"}`}>{Number(day.slice(-2))}</span>
        <span className="text-[16px] font-medium leading-snug text-granite-900 lg:mt-2 lg:block">
          {month}, <span className="text-granite-500">{dayName(day, locale, { weekday: "long" })}</span>
        </span>
        {near ? <span className="ml-auto inline-block rounded-full bg-eletrico-400 px-2.5 py-0.5 text-[13px] font-semibold text-granite-900 lg:ml-0 lg:mt-2">{near}</span> : null}
      </h2>
      <ul className="mt-2 divide-y divide-granite-100 lg:mt-0">
        {items.map((event) => (
          <Row
            key={event.slug}
            event={event}
            title={titles[event.slug] || event.title}
            basePath={basePath}
            query={query}
            words={words}
          />
        ))}
      </ul>
    </section>
  );
}

function Row({
  event,
  title,
  basePath,
  query,
  words,
}: {
  event: PlannerEvent;
  title: string;
  basePath: string;
  query: string;
  words: Words;
}) {
  const lang = useCalendarLang();
  const copy = useCalendarCopy();
  const [broken, setBroken] = useState(false);
  const photo = broken ? null : event.photo;
  const spoken = spokenLang(event.lang, lang);
  const target = resolveEventCardTarget(event.slug, event.sourceUrl, basePath, query);

  const meta = (
    <>
      <p className="text-[15px] font-semibold tabular-nums text-azulejo-600">
        {event.start || (event.intents.includes("sport") ? words.timeLater : words.allDay)}
        {event.end ? <span className="cal-event-muted font-normal text-granite-500"> {words.until} {event.end}</span> : null}
      </p>
      <p className="mt-1 text-[18px] font-semibold leading-[1.3] tracking-[-0.01em] [overflow-wrap:anywhere] lg:text-[20px]">{title}</p>
      {event.place ? <p className="cal-event-muted mt-1 line-clamp-1 text-[15px] text-granite-500">{event.place}</p> : null}
      {spoken || event.price ? (
        <p className="mt-2 flex flex-wrap gap-1.5 text-[13px] font-medium">
          {event.price ? <span className={`rounded-full px-2.5 py-0.5 ${event.free ? "bg-azulejo-50 text-azulejo-700" : "bg-granite-100 text-granite-900"}`}>{event.free ? copy.free : event.price}</span> : null}
          {spoken ? <span className="rounded-full bg-granite-100 px-2.5 py-0.5 text-granite-700">{spoken}</span> : null}
        </p>
      ) : null}
    </>
  );

  const heart = (stopNav: boolean) => (
    <div
      className={`z-10 rounded-full ${photo ? "absolute -bottom-2 -right-2 bg-white shadow-[0_1px_4px_rgba(15,42,87,0.18)]" : "relative"}`}
      {...(stopNav
        ? {
            onClick: (event: MouseEvent) => {
              event.preventDefault();
              event.stopPropagation();
            },
            onPointerDown: (event: PointerEvent) => event.stopPropagation(),
          }
        : {})}
    >
      <EventSaveButton slug={event.slug} variant="icon" />
    </div>
  );

  const photoColumn = (stopNavOnHeart: boolean) => (
    <div className="relative h-[92px] w-[92px] shrink-0 sm:h-[104px] sm:w-[156px]">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={photo!}
        alt=""
        loading="lazy"
        decoding="async"
        onError={() => setBroken(true)}
        className="pointer-events-none h-full w-full rounded-xl bg-granite-100 object-cover"
      />
      {heart(stopNavOnHeart)}
    </div>
  );

  if (!target) {
    return (
      <li className="cal-event-row flex items-start gap-4 py-4 lg:gap-6 lg:py-5 lg:first:pt-1">
        <div className={`min-w-0 flex-1 text-granite-900 ${photo ? "" : "pe-12 sm:pe-14"}`}>{meta}</div>
        {photo ? photoColumn(false) : <div className="relative shrink-0">{heart(false)}</div>}
      </li>
    );
  }

  return (
    <li className="cal-event-row group flex items-start gap-4 py-4 lg:gap-6 lg:py-5 lg:first:pt-1">
      <CalendarEventCardLink
        target={target}
        className="flex min-w-0 flex-1 items-start gap-4 text-granite-900 transition-colors hover:text-azulejo-700 lg:gap-6"
      >
        <div className={`min-w-0 flex-1 ${photo ? "" : "pe-12 sm:pe-14"}`}>{meta}</div>
        {photo ? photoColumn(true) : null}
      </CalendarEventCardLink>
      {!photo ? <div className="relative shrink-0">{heart(false)}</div> : null}
    </li>
  );
}
