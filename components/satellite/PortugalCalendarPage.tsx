import type { Metadata } from "next";
import { cookies, headers } from "next/headers";
import Image from "next/image";
import Link from "next/link";
import { CAMINO_HUB_PATH } from "@/lib/camino/community";
import { CalendarLocaleProvider } from "@/components/satellite/CalendarLocale";
import { CalendarMembers } from "@/components/satellite/CalendarMembers";
import { CalendarPlanner } from "@/components/satellite/CalendarPlanner";
import { IosCalendarFrame } from "@/components/satellite/IosCalendarFrame";
import { curatePortoEvents, intentFromParam, toPlannerEvent } from "@/lib/events/calendar-intents";
import { calendarCopy, calendarLangForRequest, CAL_COOKIE, type CalendarLang } from "@/lib/events/calendar-locale";
import { formatClock, lisbonDay, planDays, venueName, type CalendarEvent } from "@/lib/events/calendar-types";
import { listCalendarMembers } from "@/lib/events/members";
import { listPortugalEvents } from "@/lib/events/portugal-calendar";
import { cityChatForCountry } from "@/lib/satellite/city-chats";
import { mainSiteUrl, portugalCalendarPath, portugalCalendarUrl } from "@/lib/satellite/paths";
import { fitMetaDescription, fitSeoTitlePart, socialImageMetadata } from "@/lib/seo";
import { withAiMetadata } from "@/lib/seo/llm-meta";
import { cityChatDeepLink } from "@/lib/telegram/deep-link";
import { calFontClass } from "@/lib/ui/calendar-fonts";

const EVENT_BOT_URL = "https://t.me/emigro_ebot?start=cal";
const PORTO_PHOTO = "/images/corridor-portugal.webp";

/** Porto and the north. Lisbon is out of the calendar since 23 Dec 2026. */
const COPY = {
  title: "Куда пойти в Порту: события и встречи",
  h1: "Куда пойти в Порту",
  lede: "Куда пойти в Порту: встречи и знакомства, языковая практика, митапы, выставки, концерты, матчи, забеги и походы на север. Час, место, цена и язык каждого события. Для тех, кто живёт в Порту.",
} as const;

function ruCount(count: number, one: string, few: string, many: string): string {
  const mod10 = count % 10;
  const mod100 = count % 100;
  if (mod10 === 1 && mod100 !== 11) return `${count} ${one}`;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return `${count} ${few}`;
  return `${count} ${many}`;
}

/** The nearest events in one sentence, for search snippets and assistants. */
function nearestSentence(events: CalendarEvent[]): string {
  const next = events.filter((event) => formatClock(event.start_at, event.end_at)).slice(0, 3);
  if (!next.length) return "";
  const day = new Intl.DateTimeFormat("ru-RU", { timeZone: "Europe/Lisbon", day: "numeric", month: "long" });
  return `Ближайшие: ${next.map((event) => `${event.title}, ${day.format(new Date(event.start_at))}, ${venueName(event)}`).join("; ")}.`;
}

export async function calendarMetadata(): Promise<Metadata> {
  const events = curatePortoEvents(await listPortugalEvents());
  const description = fitMetaDescription(COPY.lede);
  const title = fitSeoTitlePart(COPY.title);
  const url = portugalCalendarUrl();
  const image = socialImageMetadata(mainSiteUrl("/images/og/corridor-portugal.jpg"), title);
  return withAiMetadata(
    {
      title,
      description,
      // With a handful of rows the page is thin: keep it out of the index until the feed fills up.
      robots: { index: events.length >= 10, follow: true },
      alternates: { canonical: url, languages: { "ru-RU": url, ru: url, "x-default": url } },
      openGraph: { title, description, url, siteName: "Emigro", locale: "ru_RU", type: "website", images: [image] },
      twitter: { card: "summary_large_image", title, description, images: [image.url] },
    },
    { aiDescription: `${COPY.lede} ${nearestSentence(events)}`, aiCategory: "relocation-practice", path: portugalCalendarPath() }
  );
}

export async function PortugalCalendarPage({
  searchParams,
}: {
  searchParams?: { when?: string; kind?: string; tag?: string; theme?: string; app?: string; lang?: string };
}) {
  const [allEvents, members] = await Promise.all([listPortugalEvents(), listCalendarMembers(20)]);
  const inApp =
    searchParams?.app === "1" ||
    cookies().get("emigro_cal_app")?.value === "1" ||
    /Telegram/i.test(headers().get("user-agent") || "");
  const events = curatePortoEvents(allEvents);
  const plan = planDays();
  const lang = calendarLangForRequest({ inApp, query: searchParams?.lang, cookie: cookies().get(CAL_COOKIE)?.value });
  const ui = calendarCopy(lang);
  const rawWhen = searchParams?.when || "";
  const when = /^(today|tomorrow|weekend|\d{4}-\d{2}-\d{2})$/.test(rawWhen) ? rawWhen : "";

  const planner = (
    <CalendarPlanner
      events={events.map((event) => toPlannerEvent(event, formatClock(event.start_at, event.end_at)))}
      today={plan.today}
      weekend={plan.weekend}
      basePath={portugalCalendarPath()}
      compact={inApp}
      initialWhen={when}
      initialIntent={intentFromParam(searchParams?.kind || searchParams?.tag || searchParams?.theme)}
    />
  );

  if (inApp) {
    return (
      <CalendarLocaleProvider lang={lang}>
        <main
          className={`${calFontClass} satellite-main mx-auto min-h-screen min-w-0 max-w-lg overflow-x-clip bg-[#F2F2F7] px-4 pb-16 text-granite-900`}
          style={{ paddingTop: "max(1rem, env(safe-area-inset-top))" }}
        >
          <IosCalendarFrame />
          <h1 className="text-[28px] font-bold leading-tight tracking-[-0.02em]">{ui.h1}</h1>
          {planner}
        </main>
      </CalendarLocaleProvider>
    );
  }

  const last = events[events.length - 1];
  const until = last
    ? new Intl.DateTimeFormat("ru-RU", { timeZone: "Europe/Lisbon", day: "numeric", month: "long" }).format(new Date(last.start_at))
    : null;
  const todayCount = events.filter((event) => lisbonDay(event.start_at) === plan.today).length;

  const who = (
    <CalendarMembers
      count={members.count}
      people={members.people.slice(0, 8)}
      joinHref={mainSiteUrl(`/ru/tg-login?next=${encodeURIComponent(portugalCalendarUrl())}`)}
    />
  );

  return (
    <CalendarLocaleProvider lang={lang}>
      <div className="bg-white">
        <main className={`${calFontClass} satellite-main mx-auto min-w-0 max-w-5xl overflow-x-clip px-4 pb-20 text-granite-900`}>
          <IosCalendarFrame />
          <p className="sr-only" data-llm="facts">
            {COPY.lede} {nearestSentence(events)}
          </p>

          <header className="cal-hero grid items-center gap-4 sm:gap-6 sm:pt-8 md:grid-cols-[minmax(0,1fr)_minmax(0,400px)] md:gap-12">
            <div className="order-2 md:order-1">
              <h1 className="text-[36px] font-bold leading-[1.04] tracking-[-0.03em] sm:text-[52px]">{COPY.h1}</h1>
              <p className="mt-3 max-w-[34rem] text-[17px] leading-relaxed text-granite-700 sm:text-[19px]">
                Ужины с новыми людьми, языковая практика, митапы, выставки, матчи, забеги и походы.
                {events.length && until ? ` ${ruCount(events.length, "событие", "события", "событий").replace(" ", "\u00a0")} до ${until.replace(" ", "\u00a0")}` : ""}
                {todayCount ? `, сегодня\u00a0${todayCount}.` : "."}<span className="hidden sm:inline">{" У\u00a0каждого указано, на каком языке говорят."}</span>
              </p>
              <div className="mt-4 sm:mt-6">
                <a
                  href={EVENT_BOT_URL}
                  className="inline-flex min-h-[48px] items-center rounded-full bg-azulejo-600 px-6 text-[16px] font-semibold text-white transition-colors hover:bg-azulejo-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-azulejo-600"
                >
                  Получать напоминания в Telegram
                </a>
              </div>
              <div className="hidden sm:block">{who}</div>
            </div>
            <div className="relative order-1 -mx-4 aspect-[3/1] overflow-hidden bg-granite-100 sm:mx-0 sm:rounded-3xl md:order-2 md:aspect-[16/11]">
              <Image src={PORTO_PHOTO} alt="Дома на набережной Рибейра в Порту" fill priority sizes="(min-width: 768px) 400px, 100vw" className="object-cover" />
            </div>
          </header>

          <div className="mt-3 border-granite-100 md:mt-10 md:border-t md:pt-9">{planner}</div>
          {/* On phones the faces wait below the list, so the first screen already shows events. */}
          <div className="mt-10 sm:hidden">{who}</div>

          {lang === "ru" ? (
            <p className="mt-12 text-[17px] leading-relaxed text-granite-700">
              Собираемся в большой поход:{" "}
              <Link href={CAMINO_HUB_PATH} className="font-semibold text-azulejo-600 underline underline-offset-4 hover:no-underline">
                Камино из Порту в Сантьяго, 15–27 апреля 2027
              </Link>
            </p>
          ) : null}

          <CalendarFunnel lang={lang} />

          <section className="mt-16 max-w-3xl" aria-labelledby="faq">
            <h2 id="faq" className="text-[26px] font-bold tracking-[-0.02em]">{ui.questions}</h2>
            <div className="mt-4 divide-y divide-granite-100 border-y border-granite-100">
              {ui.faq.map((item) => (
                <details key={item.q} className="group">
                  <summary className="flex min-h-[56px] cursor-pointer list-none items-center justify-between gap-4 py-3 text-[17px] font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-azulejo-600 [&::-webkit-details-marker]:hidden">
                    {item.q}
                    <span aria-hidden className="text-[24px] font-normal leading-none text-granite-500 transition-transform group-open:rotate-45">+</span>
                  </summary>
                  <p className="max-w-[42rem] pb-5 text-[16px] leading-relaxed text-granite-700">{item.a}</p>
                </details>
              ))}
            </div>
          </section>
          <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd(lang)) }} />
          <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionLd(events)) }} />
        </main>
      </div>
    </CalendarLocaleProvider>
  );
}

function CalendarFunnel({ lang }: { lang: CalendarLang }) {
  const copy = calendarCopy(lang);
  const chat = cityChatForCountry("portugal");
  const chatHref = chat ? cityChatDeepLink(chat, "calendar") : null;
  const plain =
    "inline-flex min-h-[48px] items-center rounded-full border border-granite-300 bg-white px-5 text-[16px] font-semibold text-granite-900 transition-colors hover:border-granite-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-azulejo-600";
  return (
    <section className="mt-16 rounded-3xl bg-granite-50 px-6 py-8 sm:px-10 sm:py-10 lg:grid lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center lg:gap-12">
      <div>
        <h2 className="text-[24px] font-bold leading-tight tracking-[-0.02em] sm:text-[28px]">{copy.funnelTitle}</h2>
        <p className="mt-3 max-w-[38rem] text-[16px] leading-relaxed text-granite-700">{copy.funnelBody}</p>
      </div>
      <div className="mt-6 flex flex-wrap gap-2.5 lg:mt-0 lg:max-w-[340px]">
        {chatHref ? (
          <a href={chatHref} className="inline-flex min-h-[48px] items-center rounded-full bg-granite-900 px-5 text-[16px] font-semibold text-white transition-colors hover:bg-granite-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-azulejo-600">
            {copy.openChat}
          </a>
        ) : null}
        <Link href="/ru/portugal/wizard" className={plain}>{copy.pickVisa}</Link>
        <Link href="/ru/guides/nif-porto-kak-poluchit-2026" className={plain}>{copy.nif}</Link>
      </div>
    </section>
  );
}

function faqLd(lang: CalendarLang) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: calendarCopy(lang).faq.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  };
}

function collectionLd(events: CalendarEvent[]) {
  const list = events.slice(0, 12);
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: COPY.h1,
    description: COPY.lede,
    url: portugalCalendarUrl(),
    inLanguage: "ru-RU",
    audience: { "@type": "Audience", audienceType: "Russian-speaking residents of Porto and the north of Portugal" },
    about: {
      "@type": "Place",
      name: "Porto, Portugal",
      address: { "@type": "PostalAddress", addressLocality: "Porto", addressRegion: "Norte", addressCountry: "PT" },
      geo: { "@type": "GeoCoordinates", latitude: 41.1579, longitude: -8.6291 },
    },
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: list.length,
      itemListElement: list.map((event, index) => ({ "@type": "ListItem", position: index + 1, name: event.title, url: portugalCalendarUrl(event.slug) })),
    },
  };
}
