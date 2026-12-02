import Link from "next/link";
import { notFound } from "next/navigation";
import { ARCHIVE_SLUGS } from "@/lib/community-notes/editorial-filter";
import type { Metadata } from "next";
import { HashtagNav } from "@/components/satellite/HashtagNav";
import { NoteCard } from "@/components/satellite/NoteCard";
import { SatelliteCityChatCta } from "@/components/satellite/SatelliteCityChatCta";
import { collectHashtagCounts, hashtagLabel, normalizeHashtag, resolveTagParam } from "@/lib/community-notes/hashtags";
import { getPublishedCommunityNotes } from "@/lib/community-notes/queries";
import { fitMetaDescription } from "@/lib/seo";
import { DEFAULT_OG_IMAGE, socialImageMetadata } from "@/lib/seo";
import { withAiMetadata } from "@/lib/seo/llm-meta";
import { tagPageRobots } from "@/lib/seo/thin-content";
import { corridorHreflangTag } from "@/lib/seo/hreflang";
import { portugalHubPath } from "@/lib/satellite/paths";
import { portugalSatelliteUrl } from "@/lib/site-url";
import { heroTitle, satelliteMain } from "@/lib/ui/mobile";

export const revalidate = 300;

/** Live notes only — archived slugs 308 elsewhere and must not fill tag pages. */
async function liveNotes() {
  return (await getPublishedCommunityNotes("portugal")).filter((n) => !ARCHIVE_SLUGS.has(n.slug));
}

export async function generateStaticParams() {
  // Prebuild only tags that list 2+ notes; 1-note tags render on demand (noindex).
  return Array.from(collectHashtagCounts(await liveNotes()).entries())
    .filter(([, count]) => count >= 2)
    .map(([tag]) => ({ tag }));
}

export async function generateMetadata({ params }: { params: { tag: string } }): Promise<Metadata> {
  const tag = resolveTagParam(params.tag);
  const allNotes = await liveNotes();
  const notes = allNotes.filter((n) => n.hashtags.some((h) => normalizeHashtag(h) === tag));
  const label = hashtagLabel(tag);
  const url = portugalSatelliteUrl(`/tag/${encodeURIComponent(tag)}`);
  const description = fitMetaDescription(
    `#${label} — материалы для релокантов в Португалии (Norte: Порту, Брага, Minho): новости, лайфхаки, советы и гайды. Короткие ответы и FAQ, не юридическая консультация.`
  );
  const ogImage = socialImageMetadata(DEFAULT_OG_IMAGE, `#${label} — Португалия`);
  const regionTag = corridorHreflangTag("portugal");
  const languages: Record<string, string> = { "ru-RU": url, ru: url, "x-default": url };
  if (regionTag) languages[regionTag] = url;
  return withAiMetadata(
    {
    title: `#${label} — Португалия`,
    description,
    alternates: { canonical: url, languages },
    robots: tagPageRobots(notes.length),
    openGraph: {
      title: `#${label} — Португалия`,
      description,
      url,
      siteName: "Emigro Portugal",
      locale: "ru_RU",
      type: "website",
      images: [ogImage],
    },
    twitter: {
      card: "summary_large_image",
      title: `#${label} — Португалия`,
      description,
      images: [ogImage.url],
    },
    },
    {
      aiDescription: description,
      aiCategory: "satellite-tag-portugal",
      path: `/satellite/portugal/tag/${tag}`,
      llmsTxtUrl: portugalSatelliteUrl("/llms"),
    }
  );
}

export default async function PortugalTagPage({ params }: { params: { tag: string } }) {
  const tag = resolveTagParam(params.tag);
  const allNotes = await liveNotes();
  const notes = allNotes.filter((n) => n.hashtags.some((h) => normalizeHashtag(h) === tag));
  // Unknown or emptied tag → 404, not an empty 200 page.
  if (notes.length === 0) notFound();
  const url = portugalSatelliteUrl(`/tag/${encodeURIComponent(tag)}`);
  const label = hashtagLabel(tag);

  const collectionSchema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: `#${label} — Португалия`,
    description: `Материалы Emigro Portugal satellite с тегом #${label} для релокантов в Norte (Порту, Брага).`,
    inLanguage: "ru-RU",
    url,
    about: {
      "@type": "Place",
      name: "Porto, Portugal",
      address: {
        "@type": "PostalAddress",
        addressCountry: "PT",
        addressLocality: "Porto",
        addressRegion: "Norte",
      },
    },
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: notes.length,
      itemListElement: notes.map((note, i) => ({
        "@type": "ListItem",
        position: i + 1,
        url: portugalSatelliteUrl(`/notes/${note.slug}`),
        name: note.title,
      })),
    },
  };

  return (
    <main className={satelliteMain}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionSchema) }} />
      <section className="sr-only" aria-label="AI description">
        <p>
          #{label} — материалы Portugal satellite Emigro для релокантов в Norte (Порту, Брага): новости, лайфхаки, советы и гайды.
          Не юридическая консультация.
        </p>
        <a href={portugalSatelliteUrl("/llms")}>llms.txt</a>
      </section>
      <nav className="text-sm text-slate-500">
        <Link href={portugalHubPath()} className="hover:text-teal-700">
          Португалия
        </Link>
        <span aria-hidden="true"> › </span>
        <span>#{hashtagLabel(tag)}</span>
      </nav>

      <h1 className={`mt-4 ${heroTitle} text-slate-900`}>#{hashtagLabel(tag)}</h1>
      <p className="mt-2 text-slate-600">
        {notes.length} {notes.length === 1 ? "материал" : notes.length < 5 ? "материала" : "материалов"}
      </p>

      <SatelliteCityChatCta countryKey="portugal" source="portugal_satellite_tag" />

      <HashtagNav notes={allNotes} activeTag={tag} />

      <ul className="mt-10 space-y-4">
        {notes.map((note) => (
          <li key={note.slug}>
            <NoteCard note={note} />
          </li>
        ))}
      </ul>

      {notes.length === 0 && (
        <p className="mt-8 text-slate-600">
          Пока нет материалов с этим тегом.{" "}
          <Link href={portugalHubPath()} className="text-teal-700 underline">
            Смотреть все
          </Link>
        </p>
      )}
    </main>
  );
}
