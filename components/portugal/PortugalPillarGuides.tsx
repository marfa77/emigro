import Link from "next/link";
import { PORTUGAL_PILLAR_GUIDES } from "@/lib/portugal/pillar-guides";
import { guidePath } from "@/lib/guides/paths";

/** All 9 Portugal pillar guides — on /ru/portugal (www, same host). */
export function PortugalPillarGuides({ className = "mt-12" }: { className?: string }) {
  return (
    <section className={className} aria-labelledby="portugal-pillars-heading">
      <h2 id="portugal-pillars-heading" className="text-xl font-semibold text-slate-900">
        Опорные гайды по Португалии
      </h2>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">
        Большие разборы с источниками: визы, продление, гражданство, первые недели и бизнес.
      </p>
      <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {PORTUGAL_PILLAR_GUIDES.map((guide) => (
          <li key={guide.slug}>
            <Link
              href={guidePath(guide.slug)}
              className="block rounded-lg border border-slate-200 bg-white p-4 font-medium text-slate-900 transition hover:border-corridor-300 hover:text-corridor-800"
            >
              {guide.title}
            </Link>
          </li>
        ))}
      </ul>
      <div className="mt-5 flex flex-wrap gap-x-6 gap-y-3 text-sm font-semibold">
        <Link href="/ru/guides?topic=portugal" className="text-corridor-700 hover:underline">
          Все гайды о Португалии →
        </Link>
        <Link href={guidePath("put-santyago-porto-camino-portugues-2026")} className="text-corridor-700 hover:underline">
          Камино: пешком из Порту в Сантьяго →
        </Link>
        <Link href={guidePath("kupit-avto-portugaliya-2026")} className="text-corridor-700 hover:underline">
          Как купить подержанную машину →
        </Link>
      </div>
    </section>
  );
}
