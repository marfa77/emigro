"use client";

import { useMemo, type CSSProperties } from "react";
import { COUNTRIES_FONT } from "@/components/countries/font";
import { useCopy, useLang } from "@/components/countries/lang";
import type { CountryMarkStats } from "@/lib/countries/country-mark-types";
import {
  countryMarkPhotoWebPath,
  countryMarkQrSvg,
  markCanvas,
  markCqh,
  markCqw,
  markPhotoHeroGradientStrong,
} from "@/lib/countries/country-mark-layout";
import { CountryMarkPhotoHeroCard } from "@/lib/countries/country-mark-photo-hero";
import { countryMarkCardQrUrl } from "@/lib/countries/map-landing";
import { qrMatrix } from "@/lib/countries/qr";

/** In-app preview from CDN photo + overlay — no server render. */
export function CountryMarkClientPreview({
  code,
  stats,
  format = "story",
  className,
  style,
  onPhotoMissing,
}: {
  code: string;
  stats: CountryMarkStats;
  format?: "story" | "square";
  className?: string;
  style?: CSSProperties;
  onPhotoMissing?: () => void;
}) {
  const copy = useCopy();
  const lang = useLang();
  const S = markCanvas(format);
  const photo = countryMarkPhotoWebPath(code, format);
  const qrLink = countryMarkCardQrUrl(lang);
  const qrSvg = useMemo(() => countryMarkQrSvg(qrLink, S.qrPx, qrMatrix(qrLink)), [qrLink, S.qrPx]);
  const qrDataUrl = useMemo(() => `data:image/svg+xml,${encodeURIComponent(qrSvg)}`, [qrSvg]);
  const size = (px: number, axis: "w" | "h") => (axis === "w" ? markCqw(px, S.w) : markCqh(px, S.h));

  return (
    <div className={className} style={{ aspectRatio: `${S.w} / ${S.h}`, ...style }} aria-hidden>
      <div className="relative h-full w-full" style={{ containerType: "size" }}>
        {/* Photo error hook — delegate to outer img via transparent layer pattern */}
        <CountryMarkPhotoHeroCard
          code={code}
          lang={lang}
          stats={stats}
          format={format}
          photoSrc={photo}
          qrSrc={qrDataUrl}
          ordinalLabel={copy.countryOrdinal(stats.ordinal)}
          statsLine={copy.countryMarkTotals(stats.total, stats.continents)}
          ctaShort={copy.countryMarkCtaShort}
          size={size}
          fontFamily={COUNTRIES_FONT[lang]}
          width="100%"
          height="100%"
          textRender="browser"
          heroGradient={markPhotoHeroGradientStrong}
          onPhotoError={onPhotoMissing}
        />
      </div>
    </div>
  );
}