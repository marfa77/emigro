import Link from "next/link";
import { guidePath } from "@/lib/guides/paths";
import { pillarGuidesForNote } from "@/lib/portugal/pillar-guides";
import { mainSiteUrl, portugalDomaPath, portugalNovostroykiPath } from "@/lib/satellite/paths";

/** Notes whose readers are choosing where to live or buy → property catalogs. */
const PROPERTY_NOTE_SLUGS = new Set([
  "kupit-kvartiru-portugaliya-norte-2026",
  "arenda-dolgosrok-porto-braga-2026",
  "porto-rajony-arenda-shkoly-parki-sport-2026",
  "matosinhos-zhizn-arenda-plyazh-leca-2026",
  "pokupka-zemli-postroyka-doma-norte-portugaliya-2026",
  "porto-novostrojki-klastery-community-2026",
  "nif-porto-kak-poluchit-2026",
]);

/**
 * Topic links from a satellite note: the matching www pillar guides and, for
 * housing notes, the /novostroyki and /doma catalogs (audit Dec 2026 §3 pp. 5, 7).
 */
export function PortugalNoteCrossLinks({ slug }: { slug: string }) {
  const pillars = pillarGuidesForNote(slug);
  const property = PROPERTY_NOTE_SLUGS.has(slug);
  if (pillars.length === 0 && !property) return null;

  return (
    <section className="mt-10 rounded-xl border border-slate-200 p-5 sm:p-6" aria-labelledby="crosslinks-heading">
      <h2 id="crosslinks-heading" className="text-lg font-semibold text-slate-900">
        Подробнее по теме
      </h2>
      <ul className="mt-3 space-y-2 text-sm">
        {pillars.map((guide) => (
          <li key={guide.slug}>
            <a href={mainSiteUrl(guidePath(guide.slug))} className="font-medium text-teal-800 underline underline-offset-4 hover:text-teal-950">
              {guide.title}
            </a>
            <span className="text-slate-500"> — большой гид на emigro.online</span>
          </li>
        ))}
        {property && (
          <>
            <li>
              <Link href={portugalNovostroykiPath()} className="font-medium text-teal-800 underline underline-offset-4 hover:text-teal-950">
                Новостройки у Parque da Cidade
              </Link>
              <span className="text-slate-500"> — каталог проектов с ценами и сроками</span>
            </li>
            <li>
              <Link href={portugalDomaPath()} className="font-medium text-teal-800 underline underline-offset-4 hover:text-teal-950">
                Дома без соседей сверху и снизу
              </Link>
              <span className="text-slate-500"> — кварталы таунхаусов и вилл</span>
            </li>
          </>
        )}
      </ul>
    </section>
  );
}
