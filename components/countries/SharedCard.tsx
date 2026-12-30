import { cache } from "react";
import type { Metadata } from "next";
import { COUNTRIES_FONT } from "@/components/countries/font";
import { cardAction, cardText, isFestive } from "@/lib/countries/card";
import { COPIES, type Lang } from "@/lib/countries/copy";
import { countryName } from "@/lib/countries/list";
import { cardImage, loadCard, shareLinks, supabaseShareRepo } from "@/lib/countries/share";

type Props = { params: { token: string } };

const load = cache((token: string) => loadCard(token, supabaseShareRepo()));

export async function sharedCardMetadata({ params }: Props, lang: Lang): Promise<Metadata> {
  const card = await load(params.token).catch(() => null);
  const robots = { index: false, follow: false };
  if (!card) return { title: COPIES[lang].title, robots };
  const title = cardText(card, lang);
  const images = [{ url: cardImage(card, params.token, "wide", lang), width: 1200, height: 630 }];
  return { title, robots, openGraph: { title, images, type: "website" }, twitter: { card: "summary_large_image", title, images } };
}

export async function SharedCardPage({ params, lang }: Props & { lang: Lang }) {
  const copy = COPIES[lang];
  const card = await load(params.token);
  const [title, how] = !card
    ? [copy.linkGone, copy.linkMapHow]
    : card.kind === "map"
      ? [copy.linkMap, copy.linkMapHow]
      : card.kind === "year"
        ? [copy.linkYear(card.year), copy.linkYearHow]
        : isFestive()
          ? [copy.linkLetter, copy.linkLetterHow]
          : [copy.linkPlan, copy.linkPlanHow];
  const start = card ? `/${lang}/countries?from=${params.token}` : `/${lang}/countries`;
  const wide = card && new URL(cardImage(card, params.token, "wide", lang));
  const names = (card?.countries ?? []).map((code) => countryName(code, lang)).sort((a, b) => a.localeCompare(b, lang));

  return (
    <main className={`${COUNTRIES_FONT[lang]} satellite-main min-h-dvh bg-azulejo-600 text-white`}>
      <div className="mx-auto max-w-[680px] px-5 py-8">
        {wide && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={wide.pathname + wide.search} alt={cardText(card, lang)} width={1200} height={630} className="h-auto w-full" />
        )}
        <h1 className="mt-7 text-[34px] font-extrabold leading-[1.05] tracking-[-0.02em]">{title}</h1>
        <p className="mt-3 text-lg leading-snug">{how}</p>
        <a
          href={card ? shareLinks(params.token, lang).bot : copy.botLink}
          className="mt-6 flex min-h-14 items-center justify-center rounded-xl bg-eletrico-300 px-5 text-lg font-bold text-azulejo-900"
        >
          {card ? cardAction(card, lang) : copy.makeMap}
        </a>
        <a href={start} className="mt-2 flex min-h-12 items-center justify-center text-base font-medium underline">
          {copy.withoutTelegram}
        </a>
        {names.length > 0 && <p className="mt-6 text-base leading-relaxed">{names.join(", ")}</p>}
      </div>
    </main>
  );
}
