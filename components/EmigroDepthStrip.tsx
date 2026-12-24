import Link from "next/link";
import { getEmigroInventory } from "@/lib/emigro-inventory";
import { ES_PATHS } from "@/lib/es/corridor";
import { FR_PATHS } from "@/lib/fr/corridor";
import { withEmigroEsimUtm } from "@/lib/emigro-esim";

type Props = {
  locale: "es" | "ru" | "fr";
  className?: string;
};

/**
 * Depth / authority strip: live counts so Emigro does not read as a thin SEO shell.
 */
export function EmigroDepthStrip({ locale, className = "" }: Props) {
  const inv = getEmigroInventory();

  if (locale === "es") {
    return (
      <section
        className={`rounded-2xl border border-slate-200 bg-slate-50/90 px-5 py-5 ${className}`}
        aria-label="Alcance Emigro"
      >
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
          No es una landing fina
        </p>
        <p className="mt-2 text-sm leading-relaxed text-slate-700">
          Emigro ES: <strong>{inv.esPillars} pilares</strong> en español ·{" "}
          <strong>{inv.esOriginHubs} orígenes</strong> LATAM ·{" "}
          <strong>{inv.esDestinations} destinos</strong> (España y Portugal) · evaluador ·{" "}
          <Link href={ES_PATHS.assist} className="font-medium text-corridor-700 hover:underline">
            Assist
          </Link>
          {" · "}
          UniPrep / Prep2Go /{" "}
          <Link href={ES_PATHS.roleRadar} className="font-medium text-corridor-700 hover:underline">
            Role Radar
          </Link>
          {" · "}
          <a href={withEmigroEsimUtm("depth_strip_es")} className="font-medium text-corridor-700 hover:underline">
            eSIM Emigro
          </a>
          . Misma casa que el corredor ruso:{" "}
          <Link href="/ru" className="font-medium text-corridor-700 hover:underline">
            {inv.ruGuides}+ guías RU
          </Link>
          , corredores UE y hubs de tránsito.
        </p>
      </section>
    );
  }

  if (locale === "fr") {
    return (
      <section
        className={`rounded-2xl border border-slate-200 bg-slate-50/90 px-5 py-5 ${className}`}
        aria-label="Périmètre Emigro"
      >
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
          Pas une landing fine
        </p>
        <p className="mt-2 text-sm leading-relaxed text-slate-700">
          Emigro FR: <strong>{inv.frPillars} piliers</strong> ·{" "}
          <strong>{inv.frOriginHubs} origines</strong> (MA/DZ/TN/SN) ·{" "}
          <strong>{inv.frDestinations} destination</strong> (France) ·{" "}
          <Link href={FR_PATHS.assist} className="font-medium text-corridor-700 hover:underline">
            Assist
          </Link>
          {" · "}
          UniPrep naturalisation ·{" "}
          <a href={withEmigroEsimUtm("depth_strip_fr")} className="font-medium text-corridor-700 hover:underline">
            eSIM Emigro
          </a>
          . Même maison que{" "}
          <Link href={ES_PATHS.home} className="font-medium text-corridor-700 hover:underline">
            ES LATAM ({inv.esPillars} piliers)
          </Link>{" "}
          et{" "}
          <Link href="/ru" className="font-medium text-corridor-700 hover:underline">
            RU ({inv.ruGuides}+ guides)
          </Link>
          . Hubs :{" "}
          <Link href={FR_PATHS.home} className="font-medium text-corridor-700 hover:underline">
            /fr
          </Link>
          .
        </p>
      </section>
    );
  }

  return (
    <section
      className={`rounded-2xl border border-slate-200 bg-slate-50/90 px-5 py-5 ${className}`}
      aria-label="Масштаб Emigro"
    >
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
        Что внутри Emigro
      </p>
      <p className="mt-2 text-sm leading-relaxed text-slate-700">
        Emigro RU: <strong>{inv.ruGuides}+ гайдов</strong> · EU-коридоры ·{" "}
        <strong>{inv.transitHubs} транзитных хабов</strong> · wizard · Assist · UniPrep / Prep2Go / Role Radar ·{" "}
        <a href={withEmigroEsimUtm("depth_strip_ru")} className="font-medium text-corridor-700 hover:underline">
          eSIM Emigro
        </a>
        . Испанский контур LATAM→ES/PT:{" "}
        <Link href={ES_PATHS.home} className="font-medium text-corridor-700 hover:underline">
          {inv.esPillars} pilares ES
        </Link>
        , {inv.esOriginHubs} origin hubs. Франкофонный Maghreb→France:{" "}
        <Link href={FR_PATHS.home} className="font-medium text-corridor-700 hover:underline">
          {inv.frPillars} piliers FR
        </Link>
        .
      </p>
    </section>
  );
}
