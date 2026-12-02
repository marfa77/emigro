import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { EventSaveButton } from "@/components/satellite/EventSaveButton";
import { EventTypeIcon } from "@/components/satellite/EventTypeIcon";
import { withSatelliteAiMetadata } from "@/lib/community-notes/seo-page";
import { displayTags, eventKind, eventMeta, formatClock, formatEventWhen, tagLabel, venueName } from "@/lib/events/calendar-types";
import { mainSiteUrl, portugalCalendarPath } from "@/lib/satellite/paths";
import { EventPicture, eventPhoto } from "@/components/satellite/EventPicture";
import { GoingBlock } from "@/components/satellite/GoingBlock";
import { langName } from "@/lib/events/lang";
import { calFontClass } from "@/lib/ui/calendar-fonts";
import { getPortugalEvent } from "@/lib/events/portugal-calendar";
import { fitMetaDescription, fitSeoTitlePart } from "@/lib/seo";
import { portugalSatelliteUrl } from "@/lib/site-url";

export const revalidate = 300;

/**
 * Empty list on purpose: nothing is prerendered at build, but declaring static params
 * makes this an ISR route. Without it Vercel deployed the page as a plain function and
 * rendered every hit (cache-control: private, x-vercel-cache MISS); now the first hit
 * renders and the CDN serves the rest until `revalidate` expires.
 */
export function generateStaticParams() {
  return [];
}

type Params = { params: { slug: string } };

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
  const past = Date.parse(event.start_at) < Date.now() - 6 * 60 * 60 * 1000;
  return withSatelliteAiMetadata(
    {
      title,
      description,
      robots: past ? { index: false, follow: true } : { index: true, follow: true },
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
function EventMap({ event }: { event: { lat?: number | null; lng?: number | null; address: string | null; location: string; maps_url: string | null } }) {
  const query = event.lat && event.lng ? `${event.lat},${event.lng}` : event.address || event.location;
  if (!query || /^porto$/i.test(query.trim())) return null;
  const src = `https://www.google.com/maps?q=${encodeURIComponent(query)}&hl=ru&z=15&output=embed`;
  return (
    <section className="min-w-0 lg:col-start-1" aria-label="Карта">
      <div className="overflow-hidden rounded-3xl border border-granite-100 bg-granite-50">
        <iframe
          src={src}
          title={`Карта: ${event.location}`}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          className="block aspect-[16/10] w-full sm:aspect-[16/8]"
        />
      </div>
      <a
        href={event.maps_url || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`}
        className="mt-2 inline-flex min-h-[40px] items-center text-sm font-medium text-azulejo-600 hover:text-azulejo-700"
      >
        Открыть маршрут в Google Maps
      </a>
    </section>
  );
}

export default async function PortugalEventPage({ params }: Params) {
  const event = await getPortugalEvent(params.slug);
  if (!event) notFound();
  const clock = formatClock(event.start_at, event.end_at);
  const blurb =
    event.description && event.description.length > 120 && event.description.trim() !== event.location.trim()
      ? event.description.trim()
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

  const kind = eventKind(event);
  const date = new Date(event.start_at);
  const fmt = (options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("ru-RU", { timeZone: "Europe/Lisbon", ...options }).format(date);
  const dayNumber = fmt({ day: "numeric" });
  const monthName = fmt({ day: "numeric", month: "long" }).replace(/^\d+\s*/, "");
  const weekdayName = fmt({ weekday: "long" });
  const free = !!event.price_label && /бесплатно|free|grátis|gratuito/i.test(event.price_label);

  return (
    <main className={`${calFontClass} satellite-main mx-auto min-w-0 max-w-5xl overflow-x-clip px-4 pb-16 pt-6 text-granite-900 sm:pt-10`}>
      <Link href={portugalCalendarPath()} className="inline-flex min-h-[40px] items-center gap-1 text-sm font-medium text-azulejo-600 hover:text-azulejo-700">
        <span aria-hidden>‹</span> Все события
      </Link>
      <div className="mt-4 grid gap-8 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start">
        <article className="min-w-0">
          <EventPicture src={eventPhoto(event)} className="mb-6 aspect-[16/10] w-full overflow-hidden rounded-3xl bg-granite-50" />
          <p className="flex flex-wrap gap-2">
            {displayTags(event).map((tag) => (
              <Link
                key={tag}
                href={`${portugalCalendarPath()}?when=all&tag=${tag}`}
                className="inline-flex min-h-[32px] items-center rounded-full border border-granite-100 bg-white px-3 text-sm text-granite-700 hover:border-azulejo-200 hover:text-azulejo-700"
              >
                <EventTypeIcon type={tag} size="inline" />
                {tagLabel(tag)}
              </Link>
            ))}
          </p>
          <h1 className="mt-4 break-words font-cal-display text-3xl font-bold leading-[1.1] tracking-tight sm:text-[44px]">{event.title}</h1>
          <p className="mt-3 text-lg text-granite-500">{venueName(event)}</p>
          {blurb ? <p className="mt-6 max-w-2xl text-[17px] leading-[1.7] text-granite-700">{blurb}</p> : null}
        </article>

        <aside className="rounded-3xl border border-granite-100 bg-white p-6 lg:sticky lg:top-6 lg:col-start-2 lg:row-span-2 lg:row-start-1">
          <div className="flex items-end gap-4">
            <span className="font-cal-display text-6xl font-bold leading-none text-azulejo-600">{dayNumber}</span>
            <span className="pb-1">
              <span className="block font-semibold">{monthName}</span>
              <span className="block capitalize text-granite-500">{weekdayName}</span>
            </span>
          </div>
          <dl className="mt-6 space-y-4 text-[15px]">
            <div>
              <dt className="text-sm text-granite-500">Время</dt>
              <dd className="mt-0.5 font-medium tabular-nums">{clock || "Точный час на странице организатора"}</dd>
            </div>
            <div>
              <dt className="text-sm text-granite-500">Место</dt>
              <dd className="mt-0.5 font-medium">{event.location}</dd>
              {event.address && event.address !== event.location ? <dd className="text-granite-500">{event.address}</dd> : null}
            </div>
            <div>
              <dt className="text-sm text-granite-500">Язык</dt>
              <dd className="mt-0.5 font-medium">{langName(event.lang) || "не указан"}</dd>
            </div>
            <div>
              <dt className="text-sm text-granite-500">Цена</dt>
              <dd className="mt-0.5">
                <span className={free ? "rounded-full bg-azulejo-50 px-2.5 py-0.5 font-medium text-azulejo-700" : "font-medium"}>
                  {event.price_label || "На странице организатора"}
                </span>
              </dd>
            </div>
            {event.organizer && event.organizer !== venueName(event) ? (
              <div>
                <dt className="text-sm text-granite-500">Организатор</dt>
                <dd className="mt-0.5 font-medium">{event.organizer}</dd>
              </div>
            ) : null}
          </dl>
          <a
            href={event.source_url}
            className="mt-6 flex min-h-[48px] items-center justify-center rounded-full bg-azulejo-600 px-5 font-semibold text-white hover:bg-azulejo-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-azulejo-600"
          >
            Записаться у организатора
          </a>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <a
              href={`${portugalCalendarPath(event.slug)}/ics`}
              className="flex min-h-[44px] items-center justify-center rounded-full bg-granite-50 px-3 text-sm font-medium text-granite-700 hover:bg-granite-100"
            >
              В календарь
            </a>
            {event.maps_url ? (
              <a href={event.maps_url} className="flex min-h-[44px] items-center justify-center rounded-full bg-granite-50 px-3 text-sm font-medium text-granite-700 hover:bg-granite-100">
                Карта
              </a>
            ) : null}
          </div>
          <GoingBlock slug={event.slug} />
          <a
            href={`https://t.me/share/url?url=${encodeURIComponent(pageUrl)}&text=${encodeURIComponent(
              `Пойдём вместе? ${event.title}, ${weekdayName} ${dayNumber} ${monthName}${clock ? ` в ${clock.split("–")[0]}` : ""}`
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-[#229ED9] px-5 text-sm font-semibold text-white hover:bg-[#1c8cc2] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-azulejo-600"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
              <path d="M21.9 4.3 18.7 19.4c-.2 1.1-.9 1.3-1.8.8l-4.9-3.6-2.4 2.3c-.3.3-.5.5-1 .5l.3-5 9.1-8.2c.4-.4-.1-.6-.6-.2L6.2 13 1.4 11.5c-1-.3-1-1 .2-1.5L20.6 2.7c.9-.3 1.6.2 1.3 1.6z" />
            </svg>
            Позвать друга в Telegram
          </a>
          <div className="mt-4 flex items-center justify-between gap-2">
            <EventSaveButton slug={event.slug} />
            {event.telegram_message_id ? (
              <a href={`https://t.me/emigro_portugal/${event.telegram_message_id}`} className="text-sm text-azulejo-600 underline underline-offset-2">
                Пост в канале
              </a>
            ) : null}
          </div>
        </aside>
        <EventMap event={event} />
      </div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
    </main>
  );
}
