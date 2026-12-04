import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { CalendarBoard, type CalendarSection } from "@/components/satellite/CalendarBoard";
import { EventTypeIcon } from "@/components/satellite/EventTypeIcon";
import { withSatelliteAiMetadata } from "@/lib/community-notes/seo-page";
import {
  eventKind,
  eventTagsOf,
  formatClock,
  lisbonDay,
  lisbonWeekIndex,
  PLACE_TAGS,
  addLisbonDays,
  planDays,
  tagLabel,
  themeDot,
  themeOrder,
  TYPE_TAGS,
  venueName,
  type CalendarEvent,
} from "@/lib/events/calendar-types";
import { listPortugalEvents } from "@/lib/events/portugal-calendar";
import { listCalendarMembers } from "@/lib/events/members";
import { CalendarMembers } from "@/components/satellite/CalendarMembers";
import { IosCalendarFrame } from "@/components/satellite/IosCalendarFrame";
import { portugalCalendarPath, portugalNotePath, mainSiteUrl } from "@/lib/satellite/paths";
import { cityChatForCountry } from "@/lib/satellite/city-chats";
import { cityChatDeepLink } from "@/lib/telegram/deep-link";
import { fitMetaDescription, fitSeoTitlePart, socialImageMetadata, DEFAULT_OG_IMAGE } from "@/lib/seo";
import { portugalSatelliteUrl } from "@/lib/site-url";
import { EventPicture, eventPhoto } from "@/components/satellite/EventPicture";

export type CalendarPlace = "porto" | "lisboa";

const COPY = {
  all: {
    title: "Куда пойти в Порту и Лиссабоне 2026",
    h1: "Календарь Порту и Лиссабона",
    path: "/calendar",
    lede: "Куда пойти в Порту и Лиссабоне в 2026: походы севера, концерты, ночи, театр и матчи. Час, место и цена на эти выходные. Для тех, кто живёт в Португалии.",
    description:
      "Куда пойти в Порту и Лиссабоне в 2026: походы севера, концерты, ночи, театр и матчи. Час, место и цена на эти выходные. Для тех, кто живёт в Португалии.",
  },
  porto: {
    title: "Куда пойти в Порту 2026: выходные",
    h1: "Куда пойти в Порту",
    path: "/calendar/porto",
    lede: "Куда пойти в Порту на выходных 2026: концерты, ночи и матчи в городе, походы в Жереше, Браге и на севере. Час, место и цена. Для жизни в Порту и на севере.",
    description:
      "Куда пойти в Порту на выходных 2026: концерты, ночи и матчи в городе, походы в Жереше, Браге и на севере. Час, место и цена. Для жизни в Порту и на севере.",
  },
  lisboa: {
    title: "Афиша Лиссабона 2026: куда пойти",
    h1: "Афиша Лиссабона",
    path: "/calendar/lisboa",
    lede: "Афиша Лиссабона 2026: концерты, театр, кино и выставки с часом и местом. Куда пойти сегодня и на ближайшие выходные. Для тех, кто живёт в Лиссабоне.",
    description:
      "Афиша Лиссабона 2026: концерты, театр, кино и выставки с часом и местом. Куда пойти сегодня и на ближайшие выходные. Для тех, кто живёт в Лиссабоне.",
  },
} as const;

function byStart(a: CalendarEvent, b: CalendarEvent): number {
  return Date.parse(a.start_at) - Date.parse(b.start_at);
}

function onDays(events: CalendarEvent[], days: string[]): CalendarEvent[] {
  const set = new Set(days);
  return events.filter((event) => set.has(lisbonDay(event.start_at))).sort(byStart);
}

function ruCount(count: number, one: string, few: string, many: string): string {
  const mod10 = count % 10;
  const mod100 = count % 100;
  if (mod10 === 1 && mod100 !== 11) return `${count} ${one}`;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return `${count} ${few}`;
  return `${count} ${many}`;
}

function named(event: CalendarEvent): string {
  const where = venueName(event);
  const clock = formatClock(event.start_at, event.end_at);
  const price = event.price_label ? `, ${event.price_label}` : "";
  return `${event.title} в ${where}${clock ? `, ${clock}` : ""}${price}`;
}

function hourOf(event: CalendarEvent): number | null {
  const clock = formatClock(event.start_at, event.end_at);
  if (!clock) return null;
  const hour = Number(clock.slice(0, 2));
  return Number.isFinite(hour) ? hour : null;
}

function eveningPick(events: CalendarEvent[], theme: string): CalendarEvent | undefined {
  const timed = events.filter((event) => event.theme === theme && hourOf(event) !== null).sort(byStart);
  return timed.find((event) => {
    const hour = hourOf(event) ?? 0;
    return hour >= 17 || hour < 6;
  }) || timed[0];
}

function weekendSentence(events: CalendarEvent[], todayIsWeekend: boolean): string {
  const timed = events.filter((event) => formatClock(event.start_at, event.end_at));
  if (!timed.length) return "На эти выходные пока нет событий с часом. Ближайшие даты — ниже.";
  const hikes = timed.filter((event) => event.theme === "hike").length;
  const night = eveningPick(timed, "night");
  const show = eveningPick(timed, "culture");
  const match = eveningPick(timed, "sport");
  const when = todayIsWeekend ? "Сегодня" : "На этих выходных";
  const bits = [
    hikes ? `днём ${ruCount(hikes, "поход", "похода", "походов")}` : "",
    show ? named(show) : "",
    night && night !== show ? named(night) : "",
    match ? `Матч ${match.title}` : "",
  ].filter(Boolean);
  return `${when}: ${bits.join(". ")}.`.replace(/\s+/g, " ").trim();
}

export async function calendarMetadata(place?: CalendarPlace): Promise<Metadata> {
  const events = await listPortugalEvents();
  const plan = planDays();
  const copy = COPY[place || "all"];
  const weekend = onDays(eventsForPlace(events, place), plan.weekend);
  const live = weekendSentence(weekend, lisbonWeekIndex(plan.today) >= 5);
  const description = fitMetaDescription(copy.description);
  const title = fitSeoTitlePart(copy.title);
  const url = portugalSatelliteUrl(copy.path);
  return withSatelliteAiMetadata(
    {
      title,
      description,
      alternates: { canonical: url, languages: { "ru-RU": url, ru: url, "x-default": url } },
      openGraph: {
        title,
        description,
        url,
        siteName: "Emigro Portugal",
        locale: "ru_RU",
        type: "website",
        images: [socialImageMetadata(DEFAULT_OG_IMAGE, title)],
      },
      twitter: {
        card: "summary_large_image",
        title,
        description,
        images: [socialImageMetadata(DEFAULT_OG_IMAGE, title).url],
      },
    },
    "portugal",
    `${copy.lede} ${live}`
  );
}

const FAQ = [
  {
    q: "Куда пойти в Порту на выходных?",
    a: "В Порту на эти выходные есть концерты, ночи и матчи с часом и ценой. Походы вынесены на север: Жереш, Брага и окрестности. Отдельный список — на странице Порту.",
  },
  {
    q: "Где афиша Лиссабона?",
    a: "Концерты, театр, кино и выставки Лиссабона с часом и местом собраны на странице афиши. Часы, которых не было в карточке, стоят у организатора. Основа списка — Agenda Cultural de Lisboa.",
  },
  {
    q: "Какие походы есть на севере Португалии?",
    a: "В календаре походы с часом старта и ценой: Жереш, Пенеда-Жереш, Брага и выезды из Порту. Запись идёт на странице организатора, часто это Gerês Viver Turismo и клубы севера.",
  },
  {
    q: "Это все события Португалии?",
    a: "Нет. Здесь Порту, Лиссабон и север: походы, ночи, концерты Casa da Música, афиша Лиссабона и матчи Primeira Liga в этих городах. Алгарве, Мадейра и центр страны в календарь не входят. Закрытые площадки без открытой афиши тоже.",
  },
  {
    q: "Как не забыть событие?",
    a: "Сердечко сохраняет его в этом браузере. Кнопка «Мои» показывает только сохранённые. На странице события есть файл для календаря телефона.",
  },
  {
    q: "Как попасть на событие?",
    a: "На карточке есть страница организатора: там билет и точное время, если на афише его не было. Карта открывает точку старта или клуб.",
  },
] as const;

function eventsForPlace(events: CalendarEvent[], place?: CalendarPlace): CalendarEvent[] {
  if (place === "lisboa") return events.filter((event) => eventTagsOf(event).includes("lisboa"));
  if (place === "porto") {
    return events.filter((event) => eventTagsOf(event).some((tag) => tag === "porto" || tag === "braga" || tag === "geres" || tag === "norte"));
  }
  return events;
}

function CalendarFunnel() {
  const chat = cityChatForCountry("portugal");
  const chatHref = chat ? cityChatDeepLink(chat, "calendar") : null;
  return (
    <section className="mt-8 rounded-[22px] bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
      <div>
        <h2 className="text-[22px] font-bold tracking-tight text-black">Новенькие в Порту собираются в чате</h2>
        <p className="mt-2 max-w-xl text-[15px] leading-snug text-[#8E8E93]">
          Там зовут на встречи из календаря и отвечают про NIF, аренду и школы. Если карты ВНЖ ещё нет, подбор визы D8 или D7 займёт пару минут.
        </p>
      </div>
      <div className="mt-4 flex flex-col gap-2">
        {chatHref ? (
          <a href={chatHref} className="inline-flex min-h-[50px] items-center justify-center rounded-[14px] bg-black px-5 text-[17px] font-semibold text-white active:opacity-80">
            Открыть чат Порту
          </a>
        ) : null}
        <a
          href={mainSiteUrl("/ru/portugal/wizard")}
          className="inline-flex min-h-[50px] items-center justify-center rounded-[14px] bg-[#E5E5EA] px-5 text-[17px] font-semibold text-black active:opacity-80"
        >
          Подобрать визу
        </a>
        <Link
          href={portugalNotePath("nif-porto-kak-poluchit-2026")}
          className="inline-flex min-h-[44px] items-center justify-center text-[17px] font-semibold text-[#007AFF]"
        >
          NIF в Порту
        </Link>
      </div>
    </section>
  );
}

export async function PortugalCalendarPage({
  searchParams,
  place,
}: {
  searchParams?: { when?: string; tag?: string; theme?: string; city?: string; place?: string; app?: string };
  place?: CalendarPlace;
}) {
  const [allEvents, members] = await Promise.all([listPortugalEvents(), listCalendarMembers(20)]);
  const events = eventsForPlace(allEvents, place);
  const plan = planDays();
  const copy = COPY[place || "all"];
  // All dates by default: weekday meetups matter as much as weekends.
  const inApp = searchParams?.app === "1" || /Telegram/i.test(headers().get("user-agent") || "");
  const when = searchParams?.when === "weekend" ? "weekend" : "all";
  const rawTag = searchParams?.tag || searchParams?.theme || "";
  const rawCity = searchParams?.city || searchParams?.place || "";
  const type = (TYPE_TAGS as readonly string[]).includes(rawTag) ? rawTag : undefined;
  const city = (PLACE_TAGS as readonly string[]).includes(rawCity)
    ? rawCity
    : (PLACE_TAGS as readonly string[]).includes(rawTag)
      ? rawTag
      : undefined;
  const path = `${portugalCalendarPath()}${place ? `/${place}` : ""}`;

  const dated = when === "all" ? events : [...onDays(events, plan.weekend), ...onDays(events, plan.nextWeekend)];
  const tagged = dated.filter((event) => {
    const tags = eventTagsOf(event);
    return (!type || tags.includes(type)) && (!city || tags.includes(city));
  });
  const placed = applyPlace(tagged, place);
  const sections = buildSections(placed, plan, when, place);
  const weekendEvents = onDays(events, plan.weekend);
  const todayIsWeekend = lisbonWeekIndex(plan.today) >= 5;
  const answer = weekendSentence(weekendEvents, todayIsWeekend);

  const inCity = city ? dated.filter((event) => eventTagsOf(event).includes(city)) : dated;
  const inType = type ? dated.filter((event) => eventTagsOf(event).includes(type)) : dated;
  const typeCounts = Object.fromEntries(TYPE_TAGS.map((item) => [item, inCity.filter((event) => eventTagsOf(event).includes(item)).length]));
  const cityCounts = Object.fromEntries(PLACE_TAGS.map((item) => [item, inType.filter((event) => eventTagsOf(event).includes(item)).length]));

  const faqLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQ.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  };

  const featured = featuredPicks(weekendEvents.length >= 2 ? weekendEvents : [...weekendEvents, ...onDays(events, plan.nextWeekend)]);
  const railDays = railFor(events, plan.today);

  return (
    <main
      className="satellite-main font-ios mx-auto min-h-screen min-w-0 max-w-lg overflow-x-clip bg-[#F2F2F7] px-4 pb-16 text-black sm:max-w-3xl"
      style={{ paddingTop: "max(1.25rem, env(safe-area-inset-top))" }}
    >
      <IosCalendarFrame />
      <p className="sr-only" data-llm="facts">
        {copy.lede} {answer} Аудитория: русскоязычные в Порту, Лиссабоне и на севере Португалии.
      </p>
      <nav aria-label="Город" className="grid grid-cols-3 rounded-[10px] bg-black/[0.06] p-0.5 text-[13px] font-semibold">
        <PlaceTab href={`${portugalCalendarPath()}/porto`} active={place === "porto"} label="Порту" />
        <PlaceTab href={`${portugalCalendarPath()}/lisboa`} active={place === "lisboa"} label="Лиссабон" />
        <PlaceTab href={portugalCalendarPath()} active={!place} label="Все" />
      </nav>
      <h1 className="mt-5 text-[34px] font-bold leading-[1.05] tracking-[-0.02em] text-black">{copy.h1}</h1>
      <p className="mt-2 line-clamp-2 max-w-2xl text-[15px] leading-snug text-[#8E8E93]">{copy.lede}</p>
      <CalendarMembers
        count={members.count}
        people={members.people}
        joinHref={mainSiteUrl(`/ru/tg-login?next=${encodeURIComponent(portugalSatelliteUrl(copy.path))}`)}
        inApp={inApp}
      />

      <DateRail days={railDays} path={path} today={plan.today} />

      <div className="mt-5 flex flex-col gap-3">
        <div role="group" aria-label="Даты" className="grid grid-cols-2 rounded-[10px] bg-black/[0.06] p-0.5">
          <Segment href={linkTo(path, { tag: type, city })} active={when === "all"} label="Все даты" />
          <Segment href={linkTo(path, { when: "weekend", tag: type, city })} active={when === "weekend"} label="Выходные" />
        </div>
        <div className="-mx-4 flex gap-2 overflow-x-auto px-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {PLACE_TAGS.filter((item) => item !== "porto" && item !== "lisboa").map((item) =>
            cityCounts[item] ? (
              <Filter
                key={item}
                href={linkTo(path, { when, tag: type, city: city === item ? undefined : item })}
                active={city === item}
                label={tagLabel(item)}
                count={cityCounts[item]}
              />
            ) : null
          )}
        </div>
      </div>
      <div className="-mx-4 mt-3 flex gap-2 overflow-x-auto px-4 pb-2 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 [&::-webkit-scrollbar]:hidden">
        {TYPE_TAGS.map((item) =>
          typeCounts[item] ? (
            <Filter
              key={item}
              href={linkTo(path, { when, city, tag: type === item ? undefined : item })}
              active={type === item}
              label={tagLabel(item)}
              count={typeCounts[item]}
              icon={item}
            />
          ) : null
        )}
      </div>

      {featured.length && !type ? (
        <section className="mt-7" aria-labelledby="featured">
          <h2 id="featured" className="text-[22px] font-bold tracking-tight text-black">
            {todayIsWeekend ? "Сегодня и завтра" : "Стоит успеть на выходных"}
          </h2>
          <ul className="-mx-4 mt-3 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 [scrollbar-width:none] sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 lg:grid-cols-4 [&::-webkit-scrollbar]:hidden">
            {featured.map((event) => (
              <FeaturedCard key={event.slug} event={event} href={portugalCalendarPath(event.slug)} />
            ))}
          </ul>
        </section>
      ) : null}

      <div className="mt-7">
        <CalendarBoard sections={sections} savedPool={events} pathPrefix={portugalCalendarPath()} today={plan.today} />
      </div>

      <CalendarFunnel />

      <section className="mt-8">
        <h2 className="px-1 text-[13px] font-semibold uppercase tracking-wide text-[#8E8E93]">Вопросы</h2>
        <div className="mt-2 overflow-hidden rounded-[22px] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
          {FAQ.map((item) => (
            <details key={item.q} className="group border-b border-black/[0.06] last:border-b-0">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-4 py-3.5 text-[17px] font-medium text-black [&::-webkit-details-marker]:hidden">
                {item.q}
                <span aria-hidden className="text-[22px] font-light leading-none text-[#C7C7CC] transition-transform group-open:rotate-45">+</span>
              </summary>
              <p className="px-4 pb-4 text-[15px] leading-snug text-[#3C3C43]/80">{item.a}</p>
            </details>
          ))}
        </div>
      </section>

      <p className="mt-6 px-1 text-[13px] text-[#8E8E93]">
        Три события в день публикуем в{" "}
        <a className="text-[#007AFF]" href="https://t.me/emigro_portugal">
          @emigro_portugal
        </a>
        , а полный список здесь.
      </p>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionLd(copy, weekendEvents)) }} />
    </main>
  );
}

function featuredPicks(events: CalendarEvent[]): CalendarEvent[] {
  // Only events with a real photo; a card without one is not worth featuring.
  const ranked = events.filter((event) => formatClock(event.start_at, event.end_at) && eventPhoto(event)).sort(byStart);
  const picked: CalendarEvent[] = [];
  const kinds = new Set<string>();
  for (const event of ranked) {
    const kind = eventKind(event);
    if (kinds.has(kind)) continue;
    kinds.add(kind);
    picked.push(event);
    if (picked.length === 4) break;
  }
  return picked.sort(byStart);
}

type RailDay = { iso: string; count: number; kinds: string[] };

function railFor(events: CalendarEvent[], today: string): RailDay[] {
  const byDay = new Map<string, CalendarEvent[]>();
  for (const event of events) {
    const day = lisbonDay(event.start_at);
    byDay.set(day, [...(byDay.get(day) ?? []), event]);
  }
  const days: RailDay[] = [];
  for (let i = 0; i < 42; i++) {
    const iso = addLisbonDays(today, i);
    const items = byDay.get(iso) ?? [];
    const kinds = [...new Set(items.map((event) => eventKind(event)))].sort((a, b) => themeOrder(a) - themeOrder(b));
    days.push({ iso, count: items.length, kinds: kinds.slice(0, 3) });
  }
  return days;
}

function DateRail({ days, path, today }: { days: RailDay[]; path: string; today: string }) {
  const weekday = (iso: string) =>
    new Intl.DateTimeFormat("ru-RU", { timeZone: "Europe/Lisbon", weekday: "short" }).format(new Date(`${iso}T12:00:00Z`));
  const month = (iso: string) =>
    new Intl.DateTimeFormat("ru-RU", { timeZone: "Europe/Lisbon", month: "long" }).format(new Date(`${iso}T12:00:00Z`));
  return (
    <nav aria-label="Дни" className="-mx-4 mt-4 overflow-x-auto px-4 pb-1 pt-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      <ol className="flex gap-1">
        {days.map((day, index) => {
          const isToday = day.iso === today;
          const weekend = lisbonWeekIndex(day.iso) >= 5;
          const firstOfMonth = index === 0 || day.iso.endsWith("-01");
          const body = (
            <>
              <span className={`text-[11px] font-medium uppercase ${weekend ? "text-[#FF3B30]" : "text-[#8E8E93]"}`}>
                {weekday(day.iso).replace(".", "")}
              </span>
              <span
                className={`mt-1 grid h-9 w-9 place-items-center rounded-full text-[17px] font-semibold tabular-nums leading-none ${
                  isToday ? "bg-[#FF3B30] text-white" : day.count ? "text-black" : "text-[#C7C7CC]"
                }`}
              >
                {Number(day.iso.slice(-2))}
              </span>
              <span className="mt-1 flex h-1.5 gap-0.5">
                {day.kinds.map((kind) => (
                  <span key={kind} className={`h-1.5 w-1.5 rounded-full ${themeDot(kind)}`} />
                ))}
              </span>
            </>
          );
          const base = "flex w-11 flex-col items-center py-1";
          return (
            <li key={day.iso} className="relative shrink-0">
              {firstOfMonth ? (
                <span className="absolute -top-5 left-0 whitespace-nowrap text-[11px] font-semibold capitalize text-[#8E8E93]">{month(day.iso)}</span>
              ) : null}
              {day.count ? (
                <a
                  href={`${path}#d-${day.iso}`}
                  aria-label={`${day.iso}: ${day.count}`}
                  className={`${base} focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#007AFF]`}
                >
                  {body}
                </a>
              ) : (
                <span className={base}>{body}</span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

function FeaturedCard({ event, href }: { event: CalendarEvent; href: string }) {
  const kind = eventKind(event);
  const when = new Intl.DateTimeFormat("ru-RU", { timeZone: "Europe/Lisbon", weekday: "short", day: "numeric", month: "short" }).format(
    new Date(event.start_at)
  );
  const clock = formatClock(event.start_at, event.end_at)?.split("–")[0];
  return (
    <li className="relative w-[72%] shrink-0 snap-start overflow-hidden rounded-[22px] sm:w-auto">
      <EventPicture src={eventPhoto(event)} className="aspect-[3/4] w-full overflow-hidden bg-[#E5E5EA]" />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-black/10" />
      <div className="absolute inset-x-0 bottom-0 p-4 text-white">
        <p className="text-[13px] font-medium text-white/80">
          {when}
          {clock ? <span className="tabular-nums"> · {clock}</span> : null}
        </p>
        <Link
          href={href}
          className="mt-1 block text-[20px] font-semibold leading-tight tracking-tight after:absolute after:inset-0 after:content-[''] focus-visible:outline-none focus-visible:after:rounded-[22px] focus-visible:after:outline focus-visible:after:outline-2 focus-visible:after:outline-white"
        >
          {event.title}
        </Link>
        <p className="mt-1 truncate text-[13px] text-white/75">
          {venueName(event)}
          {event.price_label ? ` · ${event.price_label}` : ""}
        </p>
      </div>
    </li>
  );
}

function PlaceTab({ href, label, active }: { href: string; label: string; active: boolean }) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`flex min-h-[32px] items-center justify-center rounded-[8px] px-2 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#007AFF] ${
        active ? "bg-white text-black shadow-[0_1px_2px_rgba(0,0,0,0.12)]" : "text-black/80"
      }`}
    >
      {label}
    </Link>
  );
}

function Segment({ href, label, active }: { href: string; label: string; active: boolean }) {
  return (
    <Link
      href={href}
      aria-current={active ? "true" : undefined}
      className={`flex min-h-[32px] items-center justify-center rounded-[8px] text-[13px] font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#007AFF] ${
        active ? "bg-white text-black shadow-[0_1px_2px_rgba(0,0,0,0.12)]" : "text-black/70"
      }`}
    >
      {label}
    </Link>
  );
}

function applyPlace(events: CalendarEvent[], place?: string): { main: CalendarEvent[]; trips: CalendarEvent[] } {
  if (place === "lisboa") return { main: events.filter((event) => event.city === "Lisboa"), trips: [] };
  if (place === "geres") return { main: events.filter((event) => event.city === "Gerês"), trips: [] };
  if (place === "porto") {
    return {
      main: events.filter((event) => event.city === "Porto"),
      trips: events.filter(
        (event) =>
          (event.theme === "hike" || event.theme === "sport") &&
          (event.city === "Norte" || event.city === "Gerês" || event.city === "Braga")
      ),
    };
  }
  return { main: events, trips: [] };
}

function buildSections(
  placed: { main: CalendarEvent[]; trips: CalendarEvent[] },
  plan: { today: string; weekend: string[]; nextWeekend: string[] },
  when: "weekend" | "all",
  place?: string
): CalendarSection[] {
  if (when === "all") {
    const sections: CalendarSection[] = [
      { id: "all", kicker: place === "porto" ? "В Порту" : "Ближайшие недели", events: placed.main },
    ];
    if (placed.trips.length) sections.push({ id: "trips", kicker: "На север", events: placed.trips });
    return sections;
  }
  const weekendMain = onDays(placed.main, plan.weekend);
  const nextMain = onDays(placed.main, plan.nextWeekend);
  const weekendTrips = onDays(placed.trips, plan.weekend);
  const nextTrips = onDays(placed.trips, plan.nextWeekend);
  const todayLabel = lisbonWeekIndex(plan.today) >= 5 ? "Сегодня и эти выходные" : "Эти выходные";
  const sections: CalendarSection[] = [
    { id: `d-${plan.weekend[0]}`, kicker: todayLabel, events: weekendMain },
    { id: `d-${plan.nextWeekend[0]}`, kicker: "Следующие выходные", events: nextMain },
  ];
  if (weekendTrips.length) sections.push({ id: "trips-now", kicker: "На север в эти дни", events: weekendTrips });
  if (nextTrips.length) sections.push({ id: "trips-next", kicker: "На север на следующих выходных", events: nextTrips });
  return sections;
}

function linkTo(path: string, params: { when?: string; tag?: string; city?: string }): string {
  const query = new URLSearchParams();
  if (params.when === "weekend") query.set("when", "weekend");
  if (params.tag) query.set("tag", params.tag);
  if (params.city) query.set("city", params.city);
  const text = query.toString();
  return text ? `${path}?${text}` : path;
}

function formatShort(day: string): string {
  return new Intl.DateTimeFormat("ru-RU", { timeZone: "Europe/Lisbon", day: "numeric", month: "long" }).format(
    new Date(`${day}T12:00:00Z`)
  );
}

function collectionLd(
  copy: (typeof COPY)[CalendarPlace] | (typeof COPY)["all"],
  events: CalendarEvent[]
) {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: copy.h1,
    description: copy.lede,
    url: portugalSatelliteUrl(copy.path),
    inLanguage: "ru-RU",
    audience: "Russian-speaking residents in Porto, Lisbon and the north of Portugal",
    about: [
      placeSchema("Porto", "Norte", 41.1579, -8.6291),
      placeSchema("Lisbon", "Lisboa", 38.7223, -9.1393),
    ],
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: Math.min(events.length, 12),
      itemListElement: events.slice(0, 12).map((event, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: event.title,
        url: portugalSatelliteUrl(`/calendar/${event.slug}`),
      })),
    },
  };
}

function placeSchema(city: string, region: string, latitude: number, longitude: number) {
  return {
    "@type": "Place",
    name: `${city}, Portugal`,
    address: { "@type": "PostalAddress", addressLocality: city, addressRegion: region, addressCountry: "PT" },
    geo: { "@type": "GeoCoordinates", latitude, longitude },
  };
}

function Filter({ href, label, active, count, icon }: { href: string; label: string; active: boolean; count: number; icon?: string }) {
  return (
    <Link
      href={href}
      aria-current={active ? "true" : undefined}
      className={`inline-flex min-h-[34px] shrink-0 items-center gap-1.5 rounded-full px-3.5 text-[15px] font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#007AFF] ${
        active ? "bg-black text-white" : "bg-white text-black shadow-[0_1px_2px_rgba(0,0,0,0.04)]"
      }`}
    >
      {icon ? <span className={active ? "[&_svg]:!text-white" : ""}><EventTypeIcon type={icon} size="inline" /></span> : null}
      {label}
      <span className={`tabular-nums ${active ? "text-white/70" : "text-[#8E8E93]"}`}>{count}</span>
    </Link>
  );
}
