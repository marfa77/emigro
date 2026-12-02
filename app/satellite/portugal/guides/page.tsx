import type { Metadata } from "next";
import Link from "next/link";
import { requirePublishedCommunityNotes } from "@/lib/community-notes/queries";
import { ARCHIVE_SLUGS } from "@/lib/community-notes/editorial-filter";
import { withSatelliteAiMetadata } from "@/lib/community-notes/seo-page";
import { fitMetaDescription, DEFAULT_OG_IMAGE, socialImageMetadata } from "@/lib/seo";
import { groupPortugalGuides } from "@/lib/satellite/portugal-guide-groups";
import { portugalHubPath, portugalNotePath } from "@/lib/satellite/paths";
import { portugalSatellitePublicUrl, portugalSatelliteUrl } from "@/lib/site-url";
import { heroTitle, satelliteMain } from "@/lib/ui/mobile";

export const revalidate = 300;

const TITLE = "Все гайды по жизни в Португалии";
const DESCRIPTION =
  "Все руководства Emigro по Португалии на одной странице: ВНЖ и AIMA, NIF, банк, аренда и покупка жилья, медицина, школы, машина, документы и быт в Порту, Браге и на севере.";

export async function generateMetadata(): Promise<Metadata> {
  const url = portugalSatellitePublicUrl("/guides");
  const description = fitMetaDescription(DESCRIPTION);
  return withSatelliteAiMetadata(
    {
      title: TITLE,
      description,
      alternates: { canonical: url, languages: { "ru-RU": url, ru: url, "x-default": url } },
      openGraph: {
        title: TITLE,
        description,
        url,
        siteName: "Emigro Portugal",
        locale: "ru_RU",
        type: "website",
        images: [socialImageMetadata(DEFAULT_OG_IMAGE, TITLE)],
      },
      twitter: {
        card: "summary_large_image",
        title: TITLE,
        description,
        images: [socialImageMetadata(DEFAULT_OG_IMAGE, TITLE).url],
      },
    },
    "portugal",
    description,
  );
}

export default async function PortugalGuidesIndexPage() {
  const notes = (await requirePublishedCommunityNotes("portugal")).filter((note) => !ARCHIVE_SLUGS.has(note.slug));
  const groups = groupPortugalGuides(notes);
  const url = portugalSatellitePublicUrl("/guides");

  const collectionSchema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: TITLE,
    description: DESCRIPTION,
    url,
    inLanguage: "ru-RU",
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: notes.length,
      itemListElement: groups
        .flatMap((group) => group.notes)
        .map((note, index) => ({
          "@type": "ListItem",
          position: index + 1,
          url: portugalSatelliteUrl(`/notes/${note.slug}`),
          name: note.title,
        })),
    },
  };

  return (
    <main className={satelliteMain}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionSchema) }} />
      <nav className="text-sm text-slate-500">
        <Link href={portugalHubPath()} className="hover:text-teal-700">
          Португалия
        </Link>
        <span aria-hidden="true"> › </span>
        <span>Все гайды</span>
      </nav>

      <h1 className={`mt-4 ${heroTitle} text-slate-900`}>{TITLE}</h1>
      <p className="mt-3 max-w-2xl text-slate-600">
        {notes.length} руководств, сгруппированных по задачам. В каждом официальные правила отделены от практики, а внизу есть
        ссылки на первоисточники.
      </p>

      <nav aria-label="Темы" className="mt-6 flex flex-wrap gap-2">
        {groups.map((group) => (
          <a
            key={group.id}
            href={`#${group.id}`}
            className="rounded-full border border-slate-200 px-3 py-1 text-sm text-slate-700 hover:border-teal-300 hover:text-teal-800"
          >
            {group.title}
          </a>
        ))}
      </nav>

      <div className="mt-8 space-y-9">
        {groups.map((group) => (
          <section key={group.id} id={group.id} aria-labelledby={`${group.id}-heading`} className="scroll-mt-6">
            <h2 id={`${group.id}-heading`} className="text-xl font-semibold text-slate-950">
              {group.title}
            </h2>
            <ul className="mt-3 space-y-3">
              {group.notes.map((note) => (
                <li key={note.slug}>
                  <Link
                    href={portugalNotePath(note.slug)}
                    className="font-medium text-slate-900 underline decoration-slate-300 underline-offset-4 hover:text-teal-900 hover:decoration-teal-700"
                  >
                    {note.title}
                  </Link>
                  {note.excerpt ? <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-slate-600">{note.excerpt}</p> : null}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </main>
  );
}
