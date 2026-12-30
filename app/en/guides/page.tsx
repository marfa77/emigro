import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/SiteLayout";
import { listGuides } from "@/lib/guides/load";
import { enGuidePath } from "@/lib/guides/paths";
import { pageMetadata, pageUrl } from "@/lib/seo";
import { buildCollectionPageItemListSchema } from "@/lib/seo/collection-schema";

export const revalidate = 3600;

const DESCRIPTION =
  "English practical guides from Emigro: walking the Camino, Portugal and Spain residency context for international movers.";

export const metadata: Metadata = pageMetadata({
  title: "English guides — Camino, Portugal & Spain",
  description: DESCRIPTION,
  path: "/en/guides",
  locale: "en",
  aiDescription: DESCRIPTION,
  aiCategory: "relocation-guides-index",
});

export default function EnGuidesIndexPage() {
  const guides = listGuides("en");
  const indexUrl = pageUrl("/en/guides");
  const collectionSchema = buildCollectionPageItemListSchema({
    name: "English guides — Emigro",
    url: indexUrl,
    description: DESCRIPTION,
    inLanguage: "en",
    items: guides.map((guide) => ({
      url: pageUrl(enGuidePath(guide.slug)),
      name: guide.title,
    })),
  });

  return (
    <>
      {collectionSchema ? (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionSchema) }} />
      ) : null}
      <SiteHeader locale="en" />
      <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        <h1 className="text-3xl font-bold text-slate-950 sm:text-4xl">English guides</h1>
        <p className="mt-3 text-lg leading-relaxed text-slate-700">{DESCRIPTION}</p>
        <p className="mt-4 rounded-2xl border border-corridor-200 bg-corridor-50/80 px-5 py-4 text-slate-800 leading-relaxed">
          Walking the Camino Portugués from Porto in spring 2027?{" "}
          <Link href="/en/camino" className="font-semibold text-corridor-700 underline underline-offset-2 hover:no-underline">
            Join the community page
          </Link>{" "}
          for the route, shared going list, and Telegram hike chat.
        </p>
        <ul className="mt-8 space-y-4">
          {guides.map((guide) => (
            <li key={guide.slug}>
              <Link href={enGuidePath(guide.slug)} className="group block rounded-2xl border border-slate-200 bg-white p-5 hover:border-corridor-300">
                <h2 className="text-xl font-semibold text-slate-950 group-hover:text-corridor-700">{guide.title}</h2>
                {guide.excerpt ? <p className="mt-2 text-slate-600">{guide.excerpt}</p> : null}
              </Link>
            </li>
          ))}
        </ul>
      </main>
      <SiteFooter locale="en" />
    </>
  );
}