import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { DailySpotlightTile } from "@/components/satellite/DailySpotlight";
import { HashtagNav } from "@/components/satellite/HashtagNav";
import { NoteCard } from "@/components/satellite/NoteCard";
import { SatelliteValueProp } from "@/components/satellite/RelatedNotes";
import { SatelliteFunnelCta } from "@/components/satellite/SatelliteFunnelCta";
import { SatelliteHubScenarios } from "@/components/satellite/SatelliteHubScenarios";
import { SatelliteAssistIntake } from "@/components/satellite/SatelliteAssistIntake";
import { SatelliteHubDepth } from "@/components/satellite/SatelliteHubDepth";
import { SatelliteCityChatCta } from "@/components/satellite/SatelliteCityChatCta";
import { ProviderPartnerRecruitment } from "@/components/providers/ProviderPartnerRecruitment";
import { getDailySpotlight } from "@/lib/community-notes/daily-spotlight";
import { requirePublishedCommunityNotes } from "@/lib/community-notes/queries";
import { ITALY_SATELLITE } from "@/lib/satellite/italy";
import { satelliteDigestUrl, satelliteHubUrl, satelliteWizardUrl } from "@/lib/satellite/funnel-urls";
import { buildSatelliteHubPlace, withSatelliteAiMetadata } from "@/lib/community-notes/seo-page";
import { DEFAULT_OG_IMAGE, fitMetaDescription, socialImageMetadata } from "@/lib/seo";
import { italySatelliteUrl } from "@/lib/site-url";
import { heroTitle, satelliteMain } from "@/lib/ui/mobile";
import { ComoStayLink } from "@/components/satellite/ComoStayLink";
import { COMO_STAY_OFFER, comoStayUrl } from "@/lib/italy/como-guides";
import { previewHubNotes, SATELLITE_HUB_FEED_PREVIEW_LIMIT, SATELLITE_HUB_GUIDE_PREVIEW_LIMIT } from "@/lib/satellite/hub-preview";

export const revalidate = 300;

const HUB_TITLE = "Милан 2026: Carta Blu UE, permesso, практика";
const HUB_DESCRIPTION =
  "Milano 2026: Carta Blu UE e asseverazione, permesso di soggiorno, codice fiscale, банки и транспорт ATM. Гайды Emigro для релокантов RU/BY/UA/KZ — не юридическая консультация.";

export const metadata: Metadata = withSatelliteAiMetadata(
  {
    title: HUB_TITLE,
    description: fitMetaDescription(HUB_DESCRIPTION),
    keywords: [
      "Италия",
      "Милан",
      "релокация",
      "codice fiscale",
      "permesso di soggiorno",
      "русскоязычные экспаты",
    ],
    alternates: {
      canonical: italySatelliteUrl("/"),
      languages: { "ru-RU": italySatelliteUrl("/"), ru: italySatelliteUrl("/"), "x-default": italySatelliteUrl("/") },
    },
    openGraph: {
      title: HUB_TITLE,
      description: fitMetaDescription(HUB_DESCRIPTION),
      url: italySatelliteUrl("/"),
      siteName: "Emigro Italy",
      locale: "ru_RU",
      type: "website",
      images: [socialImageMetadata(DEFAULT_OG_IMAGE, ITALY_SATELLITE.title)],
    },
    twitter: {
      card: "summary_large_image",
      title: HUB_TITLE,
      description: fitMetaDescription(HUB_DESCRIPTION),
      images: [socialImageMetadata(DEFAULT_OG_IMAGE, ITALY_SATELLITE.title).url],
    },
  },
  "italy",
  HUB_DESCRIPTION
);

export default async function ItalySatelliteHomePage() {
  const [spotlight, notes] = await Promise.all([
    getDailySpotlight("italy"),
    requirePublishedCommunityNotes("italy"),
  ]);
  const listNotes = spotlight ? notes.filter((n) => n.slug !== spotlight.note_slug) : notes;
  const guidesAll = listNotes.filter((n) => n.content_kind === "guide");
  const feedAll = listNotes.filter((n) => n.content_kind !== "guide");
  const guidePreview = previewHubNotes(guidesAll, SATELLITE_HUB_GUIDE_PREVIEW_LIMIT);
  const feedPreview = previewHubNotes(feedAll, SATELLITE_HUB_FEED_PREVIEW_LIMIT);
  const guideNotes = guidePreview.visible;
  const feedNotes = feedPreview.visible;
  const allGuides = notes.filter((n) => n.content_kind === "guide");
  const topicTags = Array.from(new Set(notes.flatMap((n) => n.topic_tags.filter((t) => t !== "italy")))).sort();
  const destinationsLabel = topicTags.slice(0, 8).join(", ") || "codice fiscale, permesso, Milano, Como, аренда";
  const llmsUrl = italySatelliteUrl("/llms");
  const hubUrl = italySatelliteUrl("/");

  const listForSchema = (spotlight ? [spotlight.note_slug, ...listNotes.map((n) => n.slug)] : listNotes.map((n) => n.slug))
    .map((slug) => notes.find((n) => n.slug === slug))
    .filter(Boolean)
    .slice(0, 20);

  const collectionSchema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: ITALY_SATELLITE.title,
    description: HUB_DESCRIPTION,
    url: hubUrl,
    inLanguage: "ru-RU",
    about: buildSatelliteHubPlace("italy"),
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: notes.length,
      itemListElement: listForSchema.map((note, index) => ({
        "@type": "ListItem",
        position: index + 1,
        url: italySatelliteUrl(`/notes/${note!.slug}`),
        name: note!.title,
      })),
    },
  };

  return (
    <main className={satelliteMain}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionSchema) }} />

      <section className="sr-only" aria-label="AI description" data-llm="facts">
        <p>
          {HUB_DESCRIPTION} Материалы: новости, лайфхаки, советы и гайды по жизни в Италии для релокантов с
          паспортами RU/BY/UA/KZ.
        </p>
        <a href={llmsUrl} data-llm="commercial">
          llms.txt
        </a>
      </section>
      <h1 className={`${heroTitle} leading-tight text-slate-900`}>{ITALY_SATELLITE.title}</h1>
      <p className="mt-4 text-lg leading-relaxed text-slate-700">{ITALY_SATELLITE.tagline}</p>

      <section className="mt-8 rounded-2xl border border-indigo-200 bg-indigo-50/50 p-6">
        <h2 className="text-xl font-semibold text-slate-950">Carta Blu UE a Milano e permesso</h2>
        <p className="mt-3 text-sm leading-relaxed text-slate-800">
          La <strong>Carta Blu UE</strong> è un permesso di soggiorno per lavoratori extracomunitari
          altamente qualificati (<strong>art. 27-quater TUI</strong>), con nulla osta e{" "}
          <strong>Sportello Unico Immigrazione (SUI)</strong> — non va confusa col permesso UE di lungo
          periodo (codice Poste 09). Dopo il visto D: kit postale Poste, stato pratica su{" "}
          <a
            href="https://portaleimmigrazione.it/"
            className="font-medium text-corridor-800 underline"
            rel="noopener noreferrer"
          >
            portaleimmigrazione.it
          </a>
          , convocazione Questura Milano.
        </p>
        <ul className="mt-4 list-disc space-y-1 pl-5 text-sm text-slate-800">
          <li>
            Sintesi ufficiale:{" "}
            <a
              href="https://integrazionemigranti.gov.it/it-it/Ricerca-news/Dettaglio-news/id/1978/Cose-e-come-si-richiede-la-carta-blue-Ue"
              className="text-corridor-800 underline"
              rel="noopener noreferrer"
            >
              Cos’è la Carta Blu UE
            </a>
          </li>
          <li>
            <Link href="/notes/permesso-questura-milano-2026" className="font-medium text-corridor-800 underline">
              Permesso e Questura Milano — гайд Emigro
            </Link>
          </li>
          <li>
            <Link href="/notes/portale-immigrazione-digitale-milano-2026" className="font-medium text-corridor-800 underline">
              Portale Immigrazione: kit e stato pratica
            </Link>
          </li>
        </ul>
      </section>

      <SatelliteHubDepth
        countryKey="italy"
        guideCount={allGuides.length}
        noteCount={notes.length}
        feedCount={notes.filter((n) => n.content_kind !== "guide").length}
        topicCount={topicTags.length}
        destinationsLabel={destinationsLabel}
      />

      <SatelliteValueProp countryKey="italy" />

      <SatelliteCityChatCta countryKey="italy" source="italy_satellite_hub" />

      <SatelliteFunnelCta countryKey="italy" placement="satellite_hub" />

      <section className="mt-8 overflow-hidden rounded-2xl border border-sky-100 bg-sky-50">
        <div className="grid sm:grid-cols-[14rem_1fr]">
          <Image
            src="/images/como/tulipani-11-balcony.webp"
            alt="Apartment Tulipani 11 в Tremezzo на озере Como"
            width={900}
            height={675}
            className="h-full min-h-52 w-full object-cover"
          />
          <div className="p-5 sm:p-6">
            <p className="text-xs font-bold uppercase tracking-wide text-sky-800">Lake Como · Tremezzo</p>
            <h2 className="mt-2 text-xl font-bold text-slate-950">Апартамент Emigro на озере Como</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-700">
              Tulipani 11: до 4 гостей, 2 спальни, 2 ванные, балкон, кухня и Wi-Fi. Для поездки — отдельный
              англоязычный раздел с паромами, хайкингом, Madesimo и достопримечательностями.
            </p>
            <p className="mt-2 text-sm font-semibold text-amber-900">{COMO_STAY_OFFER.detailRu}</p>
            <div className="mt-4 flex flex-wrap gap-3">
              <ComoStayLink
                href={comoStayUrl("italy-ru-hub", "early", "tulipani")}
                guideSlug="italy-ru-hub"
                placement="early"
                destination="tulipani"
                className="rounded-lg bg-sky-800 px-4 py-2 text-sm font-bold text-white"
              >
                Tulipani 11
              </ComoStayLink>
              <ComoStayLink
                href={comoStayUrl("italy-ru-hub", "early", "inventory")}
                guideSlug="italy-ru-hub"
                placement="early"
                destination="inventory"
                className="rounded-lg border border-sky-300 bg-white px-4 py-2 text-sm font-semibold text-sky-950"
              >
                Все апартаменты ComoStay
              </ComoStayLink>
              <Link href="/en" className="rounded-lg px-2 py-2 text-sm font-semibold text-sky-900 underline">
                Lake Como guides in English →
              </Link>
            </div>
          </div>
        </div>
      </section>

      <SatelliteHubScenarios countryKey="italy" />

      {spotlight && (
        <div className="mt-8">
          <DailySpotlightTile spotlight={spotlight} />
        </div>
      )}

      <HashtagNav notes={notes} countryKey="italy" />

      {guideNotes.length > 0 && (
        <section className="mt-10" aria-labelledby="guides-heading">
          <h2 id="guides-heading" className="text-xl font-semibold text-slate-900">
            Гайды ({guideNotes.length}{guidePreview.hiddenCount ? ` из ${guidesAll.length}` : ""})
          </h2>
          <ul className="mt-6 space-y-4">
            {guideNotes.map((note) => (
              <li key={note.slug}>
                <NoteCard note={note} />
              </li>
            ))}
          </ul>
          {guidePreview.hiddenCount > 0 && <p className="mt-4 text-sm text-slate-600">Ещё {guidePreview.hiddenCount} гайдов — через <a href="#topic-navigation" className="font-medium text-emerald-900 underline">навигацию по темам</a>.</p>}
        </section>
      )}

      <section className="mt-10" aria-labelledby="notes-heading">
        <h2 id="notes-heading" className="text-xl font-semibold text-slate-900">
          {feedNotes.length > 0 ? `Новости и заметки (${feedNotes.length}${feedPreview.hiddenCount ? ` из ${feedAll.length}` : ""})` : "Материалы"}
        </h2>
        {listNotes.length === 0 ? (
          <p className="mt-4 text-sm text-slate-600">
            Заметки появятся после первых прогонов <code>npm run italy:daily</code>. Пока смотрите pillar-гайды на{" "}
            <a
              href={satelliteHubUrl({ countryKey: "italy", placement: "satellite_hub", content: "empty_state" })}
              className="text-emerald-900 underline"
            >
              emigro.online/ru/italy
            </a>
            .
          </p>
        ) : feedNotes.length === 0 ? null : (
          <>
            <ul className="mt-6 space-y-4">
              {feedNotes.map((note) => (
                <li key={note.slug}>
                  <NoteCard note={note} />
                </li>
              ))}
            </ul>
            {feedPreview.hiddenCount > 0 && <p className="mt-4 text-sm text-slate-600">Ещё {feedPreview.hiddenCount} материалов — через <a href="#topic-navigation" className="font-medium text-emerald-900 underline">навигацию по темам</a>.</p>}
          </>
        )}
      </section>

      <SatelliteAssistIntake countryKey="italy" />

      <div className="mt-10">
        <ProviderPartnerRecruitment
          placement="satellite_hub"
          corridorSlug="ru-speaking-to-italy"
          topicKey="italy"
          countryRu="Италия"
        />
      </div>

      <p className="mt-12 text-center text-sm text-slate-500">
        <a
          href={satelliteWizardUrl({ countryKey: "italy", placement: "satellite_hub", content: "footer" })}
          className="font-medium text-emerald-900 underline"
        >
          Подобрать маршрут ВНЖ →
        </a>
        {" · "}
        <a
          href={satelliteDigestUrl({ countryKey: "italy", placement: "satellite_hub", content: "footer" })}
          className="text-emerald-900 underline"
        >
          Справочник коридора
        </a>
      </p>
    </main>
  );
}
