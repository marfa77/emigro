import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ComoStayLink } from "@/components/satellite/ComoStayLink";
import {
  COMO_GUIDES,
  COMO_MERCATINO_TG,
  comoStayUrl,
} from "@/lib/italy/como-guides";
import { COMO_EDITORIAL_ASSETS, getComoGuideMedia } from "@/lib/italy/como-media";
import { italySatelliteUrl } from "@/lib/site-url";
import { comoDisplay } from "@/lib/ui/como-fonts";

const title = "Lake Como apartment in Tremezzo for four, with lake view";
const description =
  "Tulipani 11: a two-bedroom apartment in Tremezzo with a lake-view balcony. Plus local guides to ferries, villas, hikes and skiing.";
const HERO_IMAGE = "/images/como/tulipani-11-balcony.webp";

export const metadata: Metadata = {
  title,
  description,
  alternates: {
    canonical: italySatelliteUrl("/en"),
    languages: { en: italySatelliteUrl("/en"), "x-default": italySatelliteUrl("/en") },
  },
  openGraph: {
    title,
    description,
    url: italySatelliteUrl("/en"),
    type: "website",
    locale: "en_GB",
    images: [{ url: italySatelliteUrl(HERO_IMAGE), width: 1200, height: 900, alt: "Lake view from the balcony of Tulipani 11" }],
  },
};

const PLACES = [
  {
    assetId: "villa-balbianello",
    alt: "Villa del Balbianello on its wooded promontory, seen from the air",
    name: "Villa del Balbianello",
    text: "Follow the Greenway south to Lenno, then walk out to the villa. Reserve your visit in advance.",
    guide: "best-things-to-do-lake-como-tremezzo",
    link: "Plan the villas",
  },
  {
    assetId: "villa-carlotta",
    alt: "Villa Carlotta and its terraced garden above the lake road in Tremezzo",
    name: "Villa Carlotta",
    text: "The big garden villa is in Tremezzo itself. Allow two to three hours.",
    guide: "best-things-to-do-lake-como-tremezzo",
    link: "Check opening dates",
  },
  {
    assetId: "varenna",
    alt: "Varenna waterfront and ferry landing",
    name: "Bellagio and Varenna",
    text: "Central-lake ferries cross from Cadenabbia, the next village north.",
    guide: "lake-como-ferry-guide-timetables",
    link: "See how the ferries work",
  },
] as const;

/** Short labels for the list; the guide pages keep their own titles. */
const GUIDE_LINES: Record<string, { name: string; text: string }> = {
  "best-things-to-do-lake-como-tremezzo": { name: "Ten places to see", text: "Villas, towns and viewpoints, with a three-day plan" },
  "lake-como-ferry-guide-timetables": { name: "Ferries", text: "Which pier to use and what to do if you miss the last boat" },
  "lake-como-hiking-best-trails": { name: "Hikes", text: "Five trails, from the lakeside Greenway to the summits" },
  "madesimo-ski-trip-from-lake-como": { name: "Skiing in Madesimo", text: "The road, the lifts and a workable day plan" },
  "lake-como-yellow-pages-transport-services": { name: "Useful contacts", text: "Buses, trains, boats and emergency numbers" },
};

const APARTMENT_FACTS = [
  ["Sleeps", "4 guests in 2 bedrooms"],
  ["Bathrooms", "2"],
  ["Outside", "Balcony with lake view"],
  ["Kitchen", "Oven, fridge, coffee machine"],
  ["Comfort", "Air conditioning, Wi-Fi, washing machine"],
  ["Parking", "On the street"],
  ["Ferry pier and bus", "1.2 km away"],
] as const;

const CTA = "Check dates at Tulipani 11";
const buttonClass =
  "inline-flex min-h-12 items-center justify-center rounded-md bg-[#E9B44C] px-6 py-3 text-base font-semibold text-[#12384B] hover:bg-[#F2C468] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E9B44C]";

function asset(id: string) {
  const found = COMO_EDITORIAL_ASSETS.find((item) => item.id === id);
  if (!found) throw new Error(`Unknown Como photo: ${id}`);
  return found;
}

export default function ComoEnglishLandingPage() {
  const guides = Object.keys(GUIDE_LINES).flatMap((slug) => {
    const guide = COMO_GUIDES.find((item) => item.slug === slug);
    const photo = getComoGuideMedia(slug)?.photos[0];
    return guide && photo ? [{ slug, photo, ...GUIDE_LINES[slug] }] : [];
  });
  const credits = [...PLACES.map((place) => asset(place.assetId)), ...guides.map((guide) => guide.photo)].filter(
    (photo, index, all) => all.findIndex((other) => other.creditUrl === photo.creditUrl) === index,
  );
  const [leadPlace, ...otherPlaces] = PLACES;

  const schema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: title,
    description,
    url: italySatelliteUrl("/en"),
    inLanguage: "en",
    about: {
      "@type": "Place",
      name: "Lake Como",
      address: { "@type": "PostalAddress", addressRegion: "Lombardy", addressCountry: "IT" },
      geo: { "@type": "GeoCoordinates", latitude: 45.984, longitude: 9.216 },
    },
    mainEntity: {
      "@type": "ItemList",
      itemListElement: COMO_GUIDES.map((guide, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: guide.title,
        url: italySatelliteUrl(`/en/guides/${guide.slug}`),
      })),
    },
  };

  return (
    <main lang="en" className="bg-white text-[#1B2B33]">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />

      <section className="bg-[#12384B] text-white lg:grid lg:min-h-[min(44rem,calc(100vh-4rem))] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
        <div className="relative aspect-[4/3] sm:aspect-[16/9] lg:order-2 lg:aspect-auto">
          <Image
            src={HERO_IMAGE}
            alt="Lake Como and the mountains from the balcony of Tulipani 11, with a table and chairs"
            fill
            priority
            sizes="(min-width: 1024px) 54vw, 100vw"
            className="object-cover"
          />
        </div>
        <div className="flex flex-col justify-center px-4 py-10 sm:px-6 lg:py-16 lg:pl-[max(1.5rem,calc((100vw-72rem)/2+1.5rem))] lg:pr-12">
          <h1 className={`${comoDisplay.className} text-balance text-[2.5rem] leading-[1.08] sm:text-6xl`}>
            Lake Como from your own balcony
          </h1>
          <p className="mt-5 max-w-[34rem] text-lg leading-relaxed text-[#DCE8EC]">
            Tulipani 11 is a two-bedroom apartment for four in Tremezzo, on the lake’s western shore. Villas, ferries
            and the lakeside path are close enough to leave the car parked.
          </p>
          <div className="mt-8">
            <ComoStayLink
              href={comoStayUrl("lake-como-hub", "early", "tulipani")}
              guideSlug="lake-como-hub"
              placement="early"
              destination="tulipani"
              className={buttonClass}
            >
              {CTA}
            </ComoStayLink>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24" aria-labelledby="places-heading">
        <h2 id="places-heading" className={`${comoDisplay.className} max-w-2xl text-balance text-4xl leading-tight text-[#12384B] sm:text-5xl`}>
          What you can reach from Tremezzo without a car
        </h2>
        <div className="mt-10 grid gap-10 lg:grid-cols-[1.5fr_1fr] lg:gap-12">
          <PlaceFigure place={leadPlace} large />
          <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-1">
            {otherPlaces.map((place) => (
              <PlaceFigure key={place.name} place={place} />
            ))}
          </div>
        </div>
      </section>

      <section id="apartment" className="scroll-mt-4 bg-[#E8F0F2]" aria-labelledby="apartment-heading">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-16 sm:px-6 sm:py-24 lg:grid-cols-2 lg:items-center lg:gap-16">
          <Image
            src="/images/como/tulipani-11-living.webp"
            alt="Living room of Tulipani 11, opening onto the balcony"
            width={1200}
            height={900}
            sizes="(min-width: 1024px) 540px, 100vw"
            className="h-auto w-full"
          />
          <div>
            <h2 id="apartment-heading" className={`${comoDisplay.className} text-4xl leading-tight text-[#12384B] sm:text-5xl`}>
              Tulipani 11
            </h2>
            <dl className="mt-6 divide-y divide-[#12384B]/15">
              {APARTMENT_FACTS.map(([term, value]) => (
                <div key={term} className="grid grid-cols-[9rem_1fr] gap-4 py-2.5">
                  <dt className="text-[#4A6472]">{term}</dt>
                  <dd className="font-medium">{value}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
              <ComoStayLink
                href={comoStayUrl("lake-como-hub", "final", "tulipani")}
                guideSlug="lake-como-hub"
                placement="final"
                destination="tulipani"
                className={buttonClass}
              >
                {CTA}
              </ComoStayLink>
              <ComoStayLink
                href={comoStayUrl("lake-como-hub", "final", "inventory")}
                guideSlug="lake-como-hub"
                placement="final"
                destination="inventory"
                className="py-2 font-medium text-[#12384B] underline underline-offset-4 hover:no-underline"
              >
                See other ComoStay homes
              </ComoStayLink>
            </div>
            <p className="mt-4 text-[#4A6472]">
              You book directly with ComoStay on its own website.
            </p>
          </div>
        </div>
      </section>

      <section id="guides" className="mx-auto max-w-6xl scroll-mt-4 px-4 py-16 sm:px-6 sm:py-24" aria-labelledby="guides-heading">
        <h2 id="guides-heading" className={`${comoDisplay.className} text-4xl leading-tight text-[#12384B] sm:text-5xl`}>
          Plan your days
        </h2>
        <ul className="mt-8 grid gap-x-12 md:grid-cols-2">
          {guides.map((guide) => (
            <li key={guide.slug} className="border-t border-[#12384B]/15">
              <Link href={`/en/guides/${guide.slug}`} className="group flex items-center gap-5 py-5">
                <Image
                  src={guide.photo.src}
                  alt=""
                  width={224}
                  height={160}
                  sizes="112px"
                  className="h-20 w-28 shrink-0 object-cover"
                />
                <span>
                  <span className="block text-lg font-semibold text-[#12384B] group-hover:underline">{guide.name}</span>
                  <span className="mt-1 block leading-snug text-[#4A6472]">{guide.text}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <p className="mt-10 max-w-2xl text-[#4A6472]">
          Need second-hand skis or kids’ gear while you are here? Try the local Telegram flea market,{" "}
          <a
            href={COMO_MERCATINO_TG.url}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-[#12384B] underline underline-offset-4"
          >
            {COMO_MERCATINO_TG.title}
          </a>
          .
        </p>
        <p className="mt-10 text-xs leading-relaxed text-[#5B7280]">
          Apartment photos: ComoStay. Other photos:{" "}
          {credits.map((photo, index) => (
            <span key={photo.creditUrl}>
              {index > 0 ? ", " : ""}
              <a href={photo.creditUrl} target="_blank" rel="noopener noreferrer" className="underline">
                {photo.credit}
              </a>{" "}
              (
              <a href={photo.licenseUrl} target="_blank" rel="noopener noreferrer" className="underline">
                {photo.license}
              </a>
              )
            </span>
          ))}
          . Cropped to fit.
        </p>
      </section>
    </main>
  );
}

function PlaceFigure({ place, large = false }: { place: (typeof PLACES)[number]; large?: boolean }) {
  const photo = asset(place.assetId);
  return (
    <article className={large ? "flex flex-col" : undefined}>
      <Image
        src={photo.src}
        alt={place.alt}
        width={photo.width}
        height={photo.height}
        sizes={large ? "(min-width: 1024px) 660px, 100vw" : "(min-width: 1024px) 440px, (min-width: 640px) 50vw, 100vw"}
        className={large ? "aspect-[3/2] w-full object-cover lg:aspect-auto lg:min-h-0 lg:flex-1" : "aspect-[16/9] w-full object-cover"}
      />
      <h3 className="mt-4 text-xl font-semibold text-[#12384B]">{place.name}</h3>
      <p className="mt-1 leading-relaxed">{place.text}</p>
      <Link
        href={`/en/guides/${place.guide}`}
        className="mt-1 inline-block py-1 font-medium text-[#12384B] underline underline-offset-4 hover:no-underline"
      >
        {place.link}
      </Link>
    </article>
  );
}
