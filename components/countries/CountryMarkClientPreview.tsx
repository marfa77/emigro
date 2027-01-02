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
} from "@/lib/countries/country-mark-layout";
import { countryMarkCardQrUrl, COUNTRIES_BOT_HANDLE } from "@/lib/countries/map-landing";
import { countryFlag, countryName } from "@/lib/countries/list";
import { qrMatrix } from "@/lib/countries/qr";
const S = MARK_STORY;
const pct = (px: number, base: number) => `${(px / base) * 100}%`;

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
    <div
      className={className}
      style={{ aspectRatio: `${S.w} / ${S.h}` }}
      aria-hidden
    >
      <div
        className={`relative h-full w-full overflow-hidden text-white ${font}`}
        style={{ background: "#0a1628" }}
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
            height: pct(S.bottomBand, S.h),
            background:
              "linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0.18) 35%, rgba(0,0,0,0.72) 100%)",
          }}
        />
        <div
          className="absolute flex flex-col"
          style={{
            left: pct(S.textLeft, S.w),
            bottom: pct(S.footerBottom + S.textBlockOffset, S.h),
            width: pct(S.textWidth, S.w),
          }}
        >
          <div style={{ fontSize: pct(S.titleSize, S.w), opacity: 0.95 }}>{title}</div>
          <div
            style={{
              fontWeight: 800,
              fontSize: pct(S.ordinalSize, S.w),
              lineHeight: 0.95,
              letterSpacing: "-0.04em",
              marginTop: pct(6, S.h),
            }}
          >
            {ordinalLabel}
          </div>
          <div className="flex items-center" style={{ marginTop: pct(10, S.h) }}>
            <span style={{ fontSize: pct(S.flagSize, S.w), marginRight: pct(14, S.w) }}>{countryFlag(code)}</span>
            <span
              style={{
                fontWeight: 800,
                fontSize: pct(nameSize, S.w),
                lineHeight: 1.02,
                letterSpacing: "-0.03em",
              }}
            >
              {name}
            </span>
          </div>
          <div style={{ fontSize: pct(S.statsSize, S.w), marginTop: pct(12, S.h), opacity: 0.98 }}>{statsLine}</div>
        </div>
        <div
          className="absolute flex items-end justify-between"
          style={{
            left: pct(S.textLeft, S.w),
            right: pct(S.padRight, S.w),
            bottom: pct(S.footerBottom, S.h),
          }}
        >
          <div className="flex flex-col" style={{ width: pct(S.footerTextWidth, S.w) }}>
            <div style={{ fontWeight: 800, fontSize: pct(S.ctaSize, S.w), lineHeight: 1.08 }}>{copy.countryMarkCta}</div>
            <div style={{ fontSize: pct(S.handleSize, S.w), marginTop: pct(10, S.h), opacity: 0.95 }}>{COUNTRIES_BOT_HANDLE}</div>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={qrDataUrl}
            alt=""
            width={S.qrPx}
            height={S.qrPx}
            style={{ width: pct(S.qrPx, S.w), height: "auto", aspectRatio: "1" }}
          />
        </div>
      </div>
    </div>
  );
}