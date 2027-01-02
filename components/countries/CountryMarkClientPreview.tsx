"use client";

import { useMemo } from "react";
import { COUNTRIES_FONT } from "@/components/countries/font";
import { useCopy, useLang } from "@/components/countries/lang";
import type { CountryMarkStats } from "@/lib/countries/country-mark-types";
import {
  MARK_STORY,
  countryMarkNameSize,
  countryMarkQrSvg,
  countryStoryPhotoWebPath,
  markCqh,
  markCqw,
} from "@/lib/countries/country-mark-layout";
import { countryMarkCardQrUrl, COUNTRIES_BOT_HANDLE } from "@/lib/countries/map-landing";
import { countryFlag, countryName } from "@/lib/countries/list";
import { qrMatrix } from "@/lib/countries/qr";

const S = MARK_STORY;

/** In-app story preview from CDN photo + overlay — no server render. */
export function CountryMarkClientPreview({
  code,
  stats,
  className,
  onPhotoMissing,
}: {
  code: string;
  stats: CountryMarkStats;
  className?: string;
  onPhotoMissing?: () => void;
}) {
  const copy = useCopy();
  const lang = useLang();
  const name = countryName(code, lang);
  const nameSize = countryMarkNameSize(name, true);
  const photo = countryStoryPhotoWebPath(code);
  const qrLink = countryMarkCardQrUrl(lang);
  const qrSvg = useMemo(() => countryMarkQrSvg(qrLink, S.qrPx, qrMatrix(qrLink)), [qrLink]);
  const qrDataUrl = useMemo(() => `data:image/svg+xml,${encodeURIComponent(qrSvg)}`, [qrSvg]);

  const title = copy.countryUnlockedTitle;
  const ordinalLabel = copy.countryOrdinal(stats.ordinal);
  const statsLine = copy.countryMarkTotals(stats.total, stats.continents);
  const font = COUNTRIES_FONT[lang];

  return (
    <div className={className} style={{ aspectRatio: `${S.w} / ${S.h}` }} aria-hidden>
      <div
        className={`relative h-full w-full overflow-hidden text-white ${font}`}
        style={{ containerType: "size", background: "#0a1628" }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={photo}
          alt=""
          width={S.w}
          height={S.h}
          className="absolute inset-0 h-full w-full object-cover"
          decoding="async"
          fetchPriority="high"
          onError={onPhotoMissing}
        />
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0"
          style={{
            height: markCqh(S.bottomBand),
            background:
              "linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0.18) 35%, rgba(0,0,0,0.72) 100%)",
          }}
        />
        <div
          className="absolute flex flex-col"
          style={{
            left: markCqw(S.textLeft),
            bottom: markCqh(S.footerBottom + S.textBlockOffset),
            width: markCqw(S.textWidth),
          }}
        >
          <div style={{ fontWeight: 700, fontSize: markCqw(S.titleSize), opacity: 0.95 }}>{title}</div>
          <div
            style={{
              fontWeight: 800,
              fontSize: markCqw(S.ordinalSize),
              lineHeight: 0.95,
              letterSpacing: "-0.04em",
              marginTop: markCqh(6),
            }}
          >
            {ordinalLabel}
          </div>
          <div className="flex items-center" style={{ marginTop: markCqh(10) }}>
            <span style={{ fontSize: markCqw(S.flagSize), marginRight: markCqw(14), lineHeight: 1 }}>{countryFlag(code)}</span>
            <span
              style={{
                fontWeight: 800,
                fontSize: markCqw(nameSize),
                lineHeight: 1.02,
                letterSpacing: "-0.03em",
              }}
            >
              {name}
            </span>
          </div>
          <div style={{ fontWeight: 700, fontSize: markCqw(S.statsSize), marginTop: markCqh(12), opacity: 0.98 }}>{statsLine}</div>
        </div>
        <div
          className="absolute flex items-end justify-between"
          style={{
            left: markCqw(S.textLeft),
            right: markCqw(S.padRight),
            bottom: markCqh(S.footerBottom),
          }}
        >
          <div className="flex flex-col" style={{ width: markCqw(S.footerTextWidth) }}>
            <div style={{ fontWeight: 800, fontSize: markCqw(S.ctaSize), lineHeight: 1.08 }}>{copy.countryMarkCta}</div>
            <div style={{ fontSize: markCqw(S.handleSize), marginTop: markCqh(10), opacity: 0.95, fontWeight: 700 }}>
              {COUNTRIES_BOT_HANDLE}
            </div>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={qrDataUrl}
            alt=""
            width={S.qrPx}
            height={S.qrPx}
            style={{ width: markCqw(S.qrPx), height: "auto", aspectRatio: "1" }}
          />
        </div>
      </div>
    </div>
  );
}