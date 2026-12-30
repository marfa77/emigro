import { cache } from "react";
import type { Metadata, Viewport } from "next";
import { Schibsted_Grotesk } from "next/font/google";
import { cardText, isFestive } from "@/lib/countries/card";
import { COPY } from "@/lib/countries/copy";
import { COUNTRY_BY_CODE } from "@/lib/countries/list";
import { cardImage, loadCard, shareLinks, supabaseShareRepo } from "@/lib/countries/share";

const font = Schibsted_Grotesk({ subsets: ["latin", "latin-ext"], weight: ["500", "700", "800"], display: "swap" });

export const dynamic = "force-dynamic";
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#1D4E9E" };

type Props = { params: { token: string } };

const load = cache((token: string) => loadCard(token, supabaseShareRepo()));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const card = await load(params.token).catch(() => null);
  const robots = { index: false, follow: false };
  if (!card) return { title: COPY.title, robots };
  const title = cardText(card);
  const images = [{ url: cardImage(card, params.token, "wide"), width: 1200, height: 630 }];
  return { title, robots, openGraph: { title, images, type: "website" }, twitter: { card: "summary_large_image", title, images } };
}

export default async function SharedCardPage({ params }: Props) {
  const card = await load(params.token);
  const plan = card?.kind === "plan";
  const letter = plan && isFestive();
  const start = card ? `/en/countries?from=${params.token}` : "/en/countries";
  const wide = card && new URL(cardImage(card, params.token, "wide"));
  const names = (card?.countries ?? []).map((code) => COUNTRY_BY_CODE.get(code)!.name).sort((a, b) => a.localeCompare(b));

  return (
    <main className={`${font.className} satellite-main min-h-dvh bg-azulejo-600 text-white`}>
      <div className="mx-auto max-w-[680px] px-5 py-8">
        {wide && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={wide.pathname + wide.search} alt={cardText(card)} width={1200} height={630} className="h-auto w-full" />
        )}
        <h1 className="mt-7 text-[34px] font-extrabold leading-[1.05] tracking-[-0.02em]">{card ? (letter ? COPY.linkLetter : plan ? COPY.linkPlan : COPY.linkMap) : COPY.linkGone}</h1>
        <p className="mt-3 text-lg leading-snug">{letter ? COPY.linkLetterHow : plan ? COPY.linkPlanHow : COPY.linkMapHow}</p>
        <a
          href={card ? shareLinks(params.token).bot : COPY.botLink}
          className="mt-6 flex min-h-14 items-center justify-center rounded-xl bg-eletrico-300 px-5 text-lg font-bold text-azulejo-900"
        >
          {letter ? COPY.writeLetter : plan ? COPY.makePlan : COPY.makeMap}
        </a>
        <a href={start} className="mt-2 flex min-h-12 items-center justify-center text-base font-medium underline">
          {COPY.withoutTelegram}
        </a>
        {names.length > 0 && <p className="mt-6 text-base leading-relaxed">{names.join(", ")}</p>}
      </div>
    </main>
  );
}
