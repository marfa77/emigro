import type { Metadata } from "next";
import { cookies, headers } from "next/headers";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CalendarLocaleProvider } from "@/components/satellite/CalendarLocale";
import { EventSaveButton } from "@/components/satellite/EventSaveButton";
import { withAiMetadata } from "@/lib/seo/llm-meta";
import { eventMeta, formatClock, formatEventWhen, lisbonDay, venueName } from "@/lib/events/calendar-types";
import { CAL_COOKIE, calendarCopy, calendarLangForRequest, intlLocale, languageName } from "@/lib/events/calendar-locale";
import { eventTexts } from "@/lib/events/event-i18n";
import { mainSiteUrl, portugalCalendarPath, portugalCalendarUrl } from "@/lib/satellite/paths";
import { EventPicture, eventPhoto } from "@/components/satellite/EventPicture";
import { EventInviteButton } from "@/components/satellite/EventInviteButton";
import { GoingBlock } from "@/components/satellite/GoingBlock";
import { eventInviteText } from "@/lib/events/event-invite";
import { IosCalendarFrame } from "@/components/satellite/IosCalendarFrame";
import { getPortugalEvent, listPortugalEvents } from "@/lib/events/portugal-calendar";
import { curatePortoEvents, toPlannerEvent, type Intent } from "@/lib/events/calendar-intents";
import { calFontClass } from "@/lib/ui/calendar-fonts";
import { fitMetaDescription, fitSeoTitlePart } from "@/lib/seo";

export const dynamic = "force-dynamic";

/** Per-person language. Metadata stays Russian; the body follows the bot cookie. */

type Params = { params: { slug: string }; searchParams?: { app?: string; lang?: string } };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const event = await getPortugalEvent(params.slug);
  if (!event) return { title: "Событие", robots: { index: false, follow: false } };
  const when = formatEventWhen(event.start_at, event.end_at);
  const fact = `${event.title}. ${eventMeta(event)}. Билет и карта на странице организатора, календарь событий Порту.`;
  const title = fitSeoTitlePart(`${event.title} — ${when}`);
  const description = fitMetaDescription(fact);
  const url = portugalCalendarUrl(event.slug);
  // /api is served on every host; the main domain keeps the URL stable for crawlers.
  const ogImage = mainSiteUrl(`/api/og/event/${event.slug}`);
  return withAiMetadata(
    {
      title,
      description,
      // Event detail pages are thin, short-lived listings (Meetup/Eventbrite/Luma imports):
      // keep them out of the index so they do not dilute the site (GSC 17.12.2026).
      // Links stay followable; canonical stays self.
      robots: { index: false, follow: true },
      alternates: { canonical: url, languages: { "ru-RU": url, ru: url, "x-default": url } },
      openGraph: {
        title,
        description,
        url,
        type: "article",
        // Branded card with date, title and the organiser photo: /api/og/event/[slug].
        images: [{ url: ogImage, width: 1200, height: 630, alt: event.title }],
      },
      twitter: { card: "summary_large_image", title, description, images: [ogImage] },
    },
    { aiDescription: fact, aiCategory: "relocation-practice", path: portugalCalendarPath(event.slug) }
  );
}

/** Keyless Google Maps embed: coordinates when the source gave them, otherwise the address. */
function EventMap({
  event,
  label,
  tappable = false,
  linkOnly = false,
}: {
  event: { lat?: number | null; lng?: number | null; address: string | null; location: string; maps_url: string | null };
  label: string;
  tappable?: boolean;
  linkOnly?: boolean;
}) {
  const query = event.lat && event.lng ? `${event.lat},${event.lng}` : event.address || event.location;
  if (!query || /^porto$/i.test(query.trim())) return null;
  const src = `https://www.google.com/maps?q=${encodeURIComponent(query)}&hl=ru&z=15&output=embed`;
  const href = event.maps_url || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
  if (linkOnly) {
    return (
      <a
        href={href}
        className="mt-2 flex min-h-[50px] items-center justify-center rounded-[14px] bg-white px-5 text-[17px] font-semibold text-[#007AFF] shadow-[0_1px_2px_rgba(0,0,0,0.04)] active:opacity-80"
      >
        {label}
      </a>
    );
  }
  if (tappable) {
    return (
      <a href={href} aria-label={label} className="block overflow-hidden rounded-[22px] bg-[#E5E5EA]">
        <iframe
          src={src}
          title={`${label}: ${event.location}`}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          className="pointer-events-none block aspect-[16/10] w-full"
        />
      </a>
    );
  }
  return (
    <section className="min-w-0 lg:col-start-1" aria-label={label}>
      <div className="overflow-hidden rounded-3xl bg-granite-100">
        <iframe
          src={src}
          title={`${label}: ${event.location}`}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          className="block aspect-[16/10] w-full sm:aspect-[16/8]"
        />
      </div>
      <a
        href={href}
        className="mt-2 inline-flex min-h-[44px] items-center text-[15px] font-semibold text-azulejo-600 hover:text-azulejo-700"
      >
        {label}
      </a>
    </section>
  );
}

export default async function PortugalEventPage({ params, searchParams }: Params) {
  const event = await getPortugalEvent(params.slug);
  if (!event) notFound();
  const inApp =
    searchParams?.app === "1" ||
    cookies().get("emigro_cal_app")?.value === "1" ||
    /Telegram/i.test(headers().get("user-agent") || "");
  const lang = calendarLangForRequest({
    inApp,
    query: searchParams?.lang,
    cookie: cookies().get(CAL_COOKIE)?.value,
  });
  const ui = calendarCopy(lang);
  const translated = await eventTexts(lang, [event.slug]);
  const title = translated[event.slug]?.title || event.title;
  const description = translated[event.slug]?.description ?? event.description;
  const clock = formatClock(event.start_at, event.end_at);
  const blurb =
    description && description.length > 120 && description.trim() !== event.location.trim()
      ? description.trim()
      : null;
  const pageUrl = portugalCalendarUrl(event.slug);
  const price = event.price_label?.match(/(\d+(?:[.,]\d{1,2})?)/)?.[1]?.replace(",", ".");
  const ld = {
    "@context": "https://schema.org",
    "@type": "Event",
    name: event.title,
    startDate: event.start_at,
    endDate: event.end_at || undefined,
    eventStatus: "https://schema.org/EventScheduled",
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    image: eventPhoto(event) || undefined,
    url: pageUrl,
    location: {
      "@type": "Place",
      name: event.location,
      address: event.address || event.location,
    },
    organizer: event.organizer ? { "@type": "Organization", name: event.organizer } : undefined,
    offers: event.price_label
      ? {
          "@type": "Offer",
          price: price || "0",
          priceCurrency: "EUR",
          url: event.source_url,
          availability: "https://schema.org/InStock",
        }
      : undefined,
  };

  const date = new Date(event.start_at);
  const fmt = (options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(intlLocale(lang), { timeZone: "Europe/Lisbon", ...options }).format(date);
  const dayNumber = fmt({ day: "numeric" });
  const monthName = fmt({ day: "numeric", month: "long" }).replace(/^\d+\s*/, "");
  const weekdayName = fmt({ weekday: "long" });
  const free = !!event.price_label && /бесплатно|free|grátis|gratuito/i.test(event.price_label);
  const backHref = inApp ? `${portugalCalendarPath()}?app=1&lang=${lang}` : portugalCalendarPath();
  const fact = [weekdayName, `${dayNumber} ${monthName}`, clock || ui.allDay, free ? ui.free : event.price_label, event.lang ? languageName(event.lang, lang) : null]
    .filter(Boolean)
    .join(" · ");
  const where = event.address && event.address !== event.location ? `${event.location} · ${event.address}` : event.location;

  if (inApp) {
    return (
      <CalendarLocaleProvider lang={lang}>
        <main
          className="satellite-main font-ios mx-auto min-h-screen min-w-0 max-w-lg overflow-x-clip bg-[#F2F2F7] px-4 pb-36 text-black"
          style={{ paddingTop: "max(0.75rem, env(safe-area-inset-top))" }}
        >
          <IosCalendarFrame />
          <div className="flex items-center justify-between">
            <Link href={backHref} className="inline-flex min-h-[44px] items-center gap-1 text-[17px] font-medium text-[#007AFF]">
              <span aria-hidden>‹</span> {ui.back}
            </Link>
            <div className="flex items-center">
              <EventSaveButton slug={event.slug} variant="icon" />
              <EventInviteButton slug={event.slug} title={title} text={eventInviteText(event)} variant="icon" />
            </div>
          </div>
          <EventPicture src={eventPhoto(event)} className="mt-1 aspect-[16/10] w-full overflow-hidden rounded-[22px] bg-[#E5E5EA]" />
          <h1 className="mt-3 break-words text-[28px] font-bold leading-[1.12] tracking-[-0.02em]">{title}</h1>
          <p className="mt-1 text-[15px] leading-snug text-[#8E8E93]">{fact}</p>
          {blurb ? <p className="mt-4 text-[17px] leading-snug text-[#3C3C43]/90">{blurb}</p> : null}
          {where ? <p className="mt-4 text-[17px] leading-snug">{where}</p> : null}
          {event.organizer && event.organizer !== venueName(event) ? (
            <p className="mt-1 text-[15px] text-[#8E8E93]">{ui.host}: {event.organizer}</p>
          ) : null}
          <div className="mt-5">
            <GoingBlock slug={event.slug} pin ticketHref={event.source_url} ticketLabel={ui.ticket} />
          </div>
          <div className="mt-5">
            <EventMap event={event} label={ui.openOnMap} linkOnly />
          </div>
          <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
        </main>
      </CalendarLocaleProvider>
    );
  }

  const sameDay = curatePortoEvents(await listPortugalEvents())
    .filter((other) => other.slug !== event.slug && lisbonDay(other.start_at) === lisbonDay(event.start_at))
    .slice(0, 4)
    .map((other) => toPlannerEvent(other, formatClock(other.start_at, other.end_at)));
  const planned = toPlannerEvent(event, clock);
  const photo = eventPhoto(event);
  const quiet =
    "flex min-h-[46px] items-center justify-center rounded-full border border-granite-300 bg-white px-4 text-[15px] font-semibold text-granite-900 transition-colors hover:border-granite-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-azulejo-600";

  return (
    <CalendarLocaleProvider lang={lang}>
      <div className="bg-white">
        <main className={`${calFontClass} satellite-main mx-auto min-w-0 max-w-5xl overflow-x-clip px-4 pb-20 pt-3 text-granite-900 sm:pt-5`}>
          <IosCalendarFrame />
          <Link href={backHref} className="inline-flex min-h-[44px] items-center gap-1.5 text-[15px] font-semibold text-azulejo-600 hover:text-azulejo-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-azulejo-600">
            <span aria-hidden>‹</span> Все события
          </Link>
          <div className="mt-2 grid gap-8 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start lg:gap-12">
            <article className="min-w-0">
              <EventPicture src={photo} className="mb-6 aspect-[16/9] w-full overflow-hidden rounded-3xl bg-granite-100" />
              <h1 className="text-[30px] font-bold leading-[1.12] tracking-[-0.025em] [overflow-wrap:anywhere] [text-wrap:balance] sm:text-[40px]">{title}</h1>
              <p className="mt-4 flex flex-wrap gap-2 text-[14px] font-medium">
                {planned.intents.map((intent) => (
                  <Link key={intent} href={`${portugalCalendarPath()}?kind=${intent}`} className="rounded-full bg-azulejo-50 px-3 py-1 text-azulejo-700 hover:bg-azulejo-100">
                    {INTENT_RU[intent]}
                  </Link>
                ))}
              </p>
              {description?.trim() && description.trim() !== event.location.trim() ? (
                <p className="mt-6 max-w-[42rem] whitespace-pre-line text-[17px] leading-[1.7] text-granite-700">{description.trim()}</p>
              ) : null}
            </article>

            <aside className="rounded-3xl bg-granite-50 p-6 lg:sticky lg:top-6 lg:col-start-2 lg:row-span-2 lg:row-start-1">
              <p className="flex items-end gap-3">
                <span className="font-cal-display text-[56px] font-medium leading-none tracking-tight">{dayNumber}</span>
                <span className="pb-0.5 text-[16px] font-medium leading-snug">
                  {monthName}
                  <span className="block text-granite-500">{weekdayName}</span>
                </span>
              </p>
              <dl className="mt-5 space-y-3.5 text-[16px]">
                <Fact label={ui.when}>{clock ? clock.replace("–", " до ") : ui.atOrganizer}</Fact>
                <Fact label={ui.where}>
                  {planned.place || event.location}
                  {event.address && event.address !== event.location ? <span className="block text-[15px] font-normal text-granite-500">{event.address}</span> : null}
                </Fact>
                {event.lang ? <Fact label={ui.language}>{languageName(event.lang, lang)}</Fact> : null}
                <Fact label={ui.price}>{event.price_label || ui.atOrganizer}</Fact>
                {event.organizer && event.organizer !== venueName(event) ? <Fact label={ui.host}>{event.organizer}</Fact> : null}
              </dl>
              <GoingBlock slug={event.slug} />
              <a href={event.source_url} className={`mt-3 ${quiet}`}>{ui.signup}</a>
              <div className="mt-2 grid grid-cols-2 gap-2">
                <a href={`${portugalCalendarPath(event.slug)}/ics`} className={quiet}>{ui.toCalendar}</a>
                <EventSaveButton slug={event.slug} />
              </div>
              <EventInviteButton slug={event.slug} title={title} text={eventInviteText(event)} />
            </aside>
            <EventMap event={event} label={ui.openOnMap} />
          </div>

          {sameDay.length ? (
            <section className="mt-14" aria-labelledby="same-day">
              <h2 id="same-day" className="text-[26px] font-bold tracking-[-0.02em]">Ещё в этот день</h2>
              <ul className="mt-4 grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-4">
                {sameDay.map((other) => (
                  <li key={other.slug} className="group relative">
                    <EventPicture src={other.photo} className="mb-3 aspect-[16/10] w-full rounded-2xl bg-granite-100" />
                    <p className="text-[15px] font-semibold tabular-nums text-azulejo-600">{other.start || ui.allDay}</p>
                    <Link href={portugalCalendarPath(other.slug)} className="mt-0.5 block text-[17px] font-semibold leading-snug after:absolute after:inset-0 after:content-[''] group-hover:text-azulejo-700">
                      {other.title}
                    </Link>
                    {other.place ? <p className="mt-1 line-clamp-1 text-[15px] text-granite-500">{other.place}</p> : null}
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
          <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
        </main>
      </div>
    </CalendarLocaleProvider>
  );
}

const INTENT_RU: Record<Intent, string> = {
  people: "Знакомства",
  language: "Языковая практика",
  work: "Работа и IT",
  culture: "Культура",
  music: "Музыка и вечеринки",
  sport: "Спорт",
  hike: "Походы",
  kids: "С детьми",
};

function Fact({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[84px_minmax(0,1fr)] gap-3">
      <dt className="text-granite-500">{label}</dt>
      <dd className="font-medium [overflow-wrap:anywhere]">{children}</dd>
    </div>
  );
}
