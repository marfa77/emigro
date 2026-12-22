import { QuickRequestForm } from "@/components/assist/QuickRequestForm";
import { getAssistCountryOptions } from "@/lib/corridor/registry";
import type { GuideLocale } from "@/lib/locale";

const COPY = {
  ru: {
    heading: "Нужна помощь с переездом?",
    body: "Оставьте email: подберём юриста или агентство под вашу задачу. Для вас бесплатно, комиссию Emigro платит специалист.",
    note: "Заявка из гайда",
  },
  es: {
    heading: "¿Necesita ayuda con su caso?",
    body: "Deje su email y le buscaremos un abogado o una agencia. Para usted es gratis: la comisión la paga el especialista.",
    note: "Заявка из испанского гайда",
  },
  fr: {
    heading: "Besoin d'aide pour votre dossier ?",
    body: "Laissez votre email : nous vous trouverons un avocat ou une agence. C'est gratuit pour vous, le spécialiste paie la commission.",
    note: "Заявка из французского гайда",
  },
  en: {
    heading: "Planning a move to Portugal or Spain?",
    body: "Leave your email — we match you with a vetted immigration lawyer or agency. Free for you; the specialist pays Emigro’s commission.",
    note: "Request from EN guide",
  },
} as const;

type Props = {
  locale: GuideLocale;
  slug: string;
  title: string;
  /** Known destination of this guide. Without it the reader may pick a country in the form. */
  country?: { segment: string; label: string };
};

/** The request form itself at the end of a guide: no hop to the Assist page. */
export function GuideHelpForm({ locale, slug, title, country }: Props) {
  const copy = COPY[locale];
  const corridorSlug = country
    ? getAssistCountryOptions().find((option) => option.value === country.segment)?.corridorSlug
    : undefined;
  return (
    <section id="help" className="scroll-mt-24 rounded-2xl border border-corridor-200 bg-corridor-50 p-5 sm:p-6">
      <h2 className="text-xl font-bold text-slate-950">{copy.heading}</h2>
      <p className="mb-4 mt-2 max-w-2xl leading-relaxed text-slate-700">{copy.body}</p>
      <QuickRequestForm
        source={`guide_${slug}`}
        locale={locale}
        countryLabel={country?.label}
        countrySegment={country?.segment}
        corridorSlug={corridorSlug}
        countries={country || locale !== "ru" ? undefined : getAssistCountryOptions()}
        contextNote={`${copy.note}: ${title}`}
      />
    </section>
  );
}
