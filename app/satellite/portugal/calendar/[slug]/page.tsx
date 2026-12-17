import type { Metadata } from "next";
import { cookies, headers } from "next/headers";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CalendarLocaleProvider } from "@/components/satellite/CalendarLocale";
import { EventSaveButton } from "@/components/satellite/EventSaveButton";
import { EventTypeIcon } from "@/components/satellite/EventTypeIcon";
import { withSatelliteAiMetadata } from "@/lib/community-notes/seo-page";
import { displayTags, eventMeta, formatClock, formatEventWhen, venueName } from "@/lib/events/calendar-types";
import { CAL_CITY_COOKIE, CAL_COOKIE, calendarCopy, calendarLangForRequest, intlLocale, languageName, parseCalendarCity, tagLabelFor } from "@/lib/events/calendar-locale";
import { eventTexts } from "@/lib/events/event-i18n";
import { mainSiteUrl, portugalCalendarPath } from "@/lib/satellite/paths";
import { EventPicture, eventPhoto } from "@/components/satellite/EventPicture";
import { EventInviteButton } from "@/components/satellite/EventInviteButton";
import { GoingBlock } from "@/components/satellite/GoingBlock";
import { eventInviteText } from "@/lib/events/event-invite";
import { IosCalendarFrame } from "@/components/satellite/IosCalendarFrame";
import { getPortugalEvent } from "@/lib/events/portugal-calendar";
import { fitMetaDescription, fitSeoTitlePart } from "@/lib/seo";
import { portugalSatelliteUrl } from "@/lib/site-url";

export const dynamic = "force-dynamic";

/** Per-person language. Metadata stays Russian; the body follows the bot cookie. */

type Params = { params: { slug: string }; searchParams?: { app?: string; lang?: string } };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const event = await getPortugalEvent(params.slug);
  if (!event) return { title: "Событие", robots: { index: false, follow: false } };
  const when = formatEventWhen(event.start_at, event.end_at);
  const fact = `${event.title}. ${eventMeta(event)}. Билет и карта на странице организатора, календарь выходных Порту и Лиссабона.`;
  const title = fitSeoTitlePart(`${event.title} — ${when}`);
  const description = fitMetaDescription(fact);
  const url = portugalSatelliteUrl(`/calendar/${event.slug}`);
  // /api is served on every host; the main domain keeps the URL stable for crawlers.
  const ogImage = mainSiteUrl(`/api/og/event/${event.slug}`);
  return withSatelliteAiMetadata(
    {
      title,
      description,
      // Event detail pages are thin, short-lived listings (Meetup/Eventbrite/Luma imports):
      // keep them out of the index so they do not dilute porto.emigro.online (GSC 17.12.2026).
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
    "portugal",
    fact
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
      <div className="overflow-hidden rounded-[22px] bg-[#E5E5EA]">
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
        className="mt-2 inline-flex min-h-[40px] items-center text-[17px] font-medium text-[#007AFF]"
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
  const pageUrl = portugalSatelliteUrl(`/calendar/${event.slug}`);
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
  const city = inApp ? parseCalendarCity(cookies().get(CAL_CITY_COOKIE)?.value) : null;
  const backHref = inApp ? `${portugalCalendarPath()}${city ? `/${city}` : ""}?app=1&lang=${lang}` : portugalCalendarPath();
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

  return (
    <CalendarLocaleProvider lang={lang}>
    <main
      className="satellite-main font-ios mx-auto min-h-screen min-w-0 max-w-lg overflow-x-clip bg-[#F2F2F7] px-4 pb-16 text-black sm:max-w-3xl"
      style={{ paddingTop: "max(0.75rem, env(safe-area-inset-top))" }}
    >
      <IosCalendarFrame />
      <Link href={backHref} className="inline-flex min-h-[44px] items-center gap-1 text-[17px] font-medium text-[#007AFF]">
        <span aria-hidden>‹</span> {ui.back}
      </Link>
      <div className="mt-1 grid gap-4 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start">
        <article className="min-w-0">
          <EventPicture src={eventPhoto(event)} className="aspect-[16/10] w-full overflow-hidden rounded-[22px] bg-[#E5E5EA]" />
          <p className="mt-3 flex flex-wrap gap-2">
            {displayTags(event).map((tag) => (
              <Link
                key={tag}
                href={inApp ? `${portugalCalendarPath()}?app=1&lang=${lang}&when=all&tag=${tag}` : `${portugalCalendarPath()}?when=all&tag=${tag}`}
                className="inline-flex min-h-[28px] items-center rounded-full bg-white px-3 text-[13px] font-medium text-black shadow-[0_1px_2px_rgba(0,0,0,0.04)]"
              >
                <EventTypeIcon type={tag} size="inline" />
                {tagLabelFor(tag, lang)}
              </Link>
            ))}
          </p>
          <h1 className="mt-3 break-words text-[28px] font-bold leading-[1.12] tracking-[-0.02em]">{title}</h1>
          <p className="mt-1 text-[17px] text-[#8E8E93]">{venueName(event)}</p>
          {blurb ? <p className="mt-4 max-w-2xl text-[17px] leading-snug text-[#3C3C43]/90">{blurb}</p> : null}
        </article>

        <aside className="rounded-[22px] bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04)] lg:sticky lg:top-6 lg:col-start-2 lg:row-span-2 lg:row-start-1">
          <div className="flex items-end gap-3">
            <span className="text-[56px] font-bold leading-none tracking-tight text-[#FF3B30]">{dayNumber}</span>
            <span className="pb-1">
              <span className="block text-[17px] font-semibold">{monthName}</span>
              <span className="block text-[15px] capitalize text-[#8E8E93]">{weekdayName}</span>
            </span>
          </div>
          <dl className="mt-4 divide-y divide-black/[0.06] text-[17px]">
            <div className="flex items-baseline justify-between gap-4 py-3">
              <dt className="text-[#8E8E93]">{ui.when}</dt>
              <dd className="text-right font-medium tabular-nums">{clock || ui.atOrganizer}</dd>
            </div>
            <div className="flex items-baseline justify-between gap-4 py-3">
              <dt className="text-[#8E8E93]">{ui.where}</dt>
              <dd className="max-w-[68%] text-right font-medium">
                {event.location}
                {event.address && event.address !== event.location ? <span className="mt-0.5 block text-[13px] font-normal text-[#8E8E93]">{event.address}</span> : null}
              </dd>
            </div>
            <div className="flex items-baseline justify-between gap-4 py-3">
              <dt className="text-[#8E8E93]">{ui.language}</dt>
              <dd className="text-right font-medium">{languageName(event.lang, lang)}</dd>
            </div>
            <div className="flex items-baseline justify-between gap-4 py-3">
              <dt className="text-[#8E8E93]">{ui.price}</dt>
              <dd className={`text-right font-medium ${free ? "text-[#34C759]" : ""}`}>
                {event.price_label || ui.atOrganizer}
              </dd>
            </div>
            {event.organizer && event.organizer !== venueName(event) ? (
              <div className="flex items-baseline justify-between gap-4 py-3">
                <dt className="text-[#8E8E93]">{ui.host}</dt>
                <dd className="text-right font-medium">{event.organizer}</dd>
              </div>
            ) : null}
          </dl>
          <a
            href={event.source_url}
            className="mt-2 flex min-h-[50px] items-center justify-center rounded-[14px] bg-[#E5E5EA] px-5 text-[17px] font-semibold text-black active:opacity-80 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
          >
            {ui.signup}
          </a>
          <div className="mt-2 grid grid-cols-2 gap-2">
            <a
              href={`${portugalCalendarPath(event.slug)}/ics`}
              className="flex min-h-[44px] items-center justify-center rounded-[12px] bg-[#E5E5EA] px-3 text-[15px] font-semibold text-black"
            >
              {ui.toCalendar}
            </a>
            {event.maps_url ? (
              <a href={event.maps_url} className="flex min-h-[44px] items-center justify-center rounded-[12px] bg-[#E5E5EA] px-3 text-[15px] font-semibold text-black">
                {ui.map}
              </a>
            ) : null}
          </div>
          <GoingBlock slug={event.slug} />
          <EventInviteButton slug={event.slug} title={title} text={eventInviteText(event)} />
          <div className="mt-4 flex items-center justify-between gap-2">
            <EventSaveButton slug={event.slug} />
            {event.telegram_message_id ? (
              <a href={`https://t.me/emigro_portugal/${event.telegram_message_id}`} className="text-[15px] font-medium text-[#007AFF]">
                {ui.channelPost}
              </a>
            ) : null}
          </div>
        </aside>
        <EventMap event={event} label={ui.map} />
      </div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
    </main>
    </CalendarLocaleProvider>
  );
}
