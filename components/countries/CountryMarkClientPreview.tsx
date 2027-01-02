"use client";

import { useMemo, type CSSProperties } from "react";
import { COUNTRIES_FONT } from "@/components/countries/font";
import { useCopy, useLang } from "@/components/countries/lang";
import type { CountryMarkStats } from "@/lib/countries/country-mark-types";
import {
  countryMarkNameSize,
  countryMarkPhotoWebPath,
  countryMarkQrSvg,
  markCanvas,
  markCardTextShadow,
  markCqh,
  markCqw,
  markPhotoBottomGradient,
  markPhotoTextColumnBackdrop,
  markPhotoTextScrimGradient,
  markPhotoTextScrimPx,
} from "@/lib/countries/country-mark-layout";
import { countryMarkCardQrUrl, COUNTRIES_BOT_HANDLE } from "@/lib/countries/map-landing";
import { countryFlag, countryName } from "@/lib/countries/list";
import { qrMatrix } from "@/lib/countries/qr";

const textBase: CSSProperties = { textShadow: markCardTextShadow };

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
  const story = format === "story";
  const name = countryName(code, lang);
  const nameSize = countryMarkNameSize(name, story);
  const photo = countryMarkPhotoWebPath(code, format);
  const qrLink = countryMarkCardQrUrl(lang);
  const qrSvg = useMemo(() => countryMarkQrSvg(qrLink, S.qrPx, qrMatrix(qrLink)), [qrLink, S.qrPx]);
  const qrDataUrl = useMemo(() => `data:image/svg+xml,${encodeURIComponent(qrSvg)}`, [qrSvg]);
  const x = (px: number) => markCqw(px, S.w);
  const y = (px: number) => markCqh(px, S.h);

  const ordinalLabel = copy.countryOrdinal(stats.ordinal);
  const statsLine = copy.countryMarkTotalsCard(stats.total, stats.continents);
  const font = COUNTRIES_FONT[lang];

  return (
    <div className={className} style={{ aspectRatio: `${S.w} / ${S.h}`, ...style }} aria-hidden>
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
          style={{ height: y(markPhotoTextScrimPx(format)), background: markPhotoTextScrimGradient }}
        />
        {(() => {
          const plate = markPhotoTextColumnBackdrop(format, nameSize);
          return (
            <div
              className="pointer-events-none absolute bg-black"
              style={{
                left: x(plate.left),
                bottom: y(plate.bottom),
                width: x(plate.width),
                height: y(plate.height),
              }}
            />
          );
        })()}
        <div
          className="absolute flex flex-col"
          style={{
            left: x(S.textLeft),
            bottom: y(S.footerBottom + S.textBlockOffset),
            width: x(S.textWidth),
            ...textBase,
          }}
        >
          <div
            style={{
              fontWeight: 800,
              fontSize: x(S.ordinalSize),
              lineHeight: 0.95,
              letterSpacing: "-0.04em",
            }}
          >
            {ordinalLabel}
          </div>
          <div className="flex items-center" style={{ marginTop: y(8) }}>
            <span style={{ fontSize: x(S.flagSize), marginRight: x(12), lineHeight: 1 }}>{countryFlag(code)}</span>
            <span
              style={{
                fontWeight: 800,
                fontSize: x(nameSize),
                lineHeight: 1.02,
                letterSpacing: "-0.03em",
              }}
            >
              {name}
            </span>
          </div>
          <div style={{ fontWeight: 700, fontSize: x(S.statsSize), marginTop: y(10), opacity: 0.98 }}>{statsLine}</div>
        </div>
        <div
          className="absolute flex items-end justify-between"
          style={{
            left: x(S.textLeft),
            right: x(S.padRight),
            bottom: y(S.footerBottom),
            ...textBase,
          }}
        >
          <div className="flex flex-col" style={{ width: x(S.footerTextWidth) }}>
            <div style={{ fontWeight: 800, fontSize: x(S.ctaSize), lineHeight: 1.08 }}>{copy.countryMarkCtaShort}</div>
            <div style={{ fontSize: x(S.handleSize), marginTop: y(8), opacity: 0.95, fontWeight: 700 }}>
              {COUNTRIES_BOT_HANDLE}
            </div>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={qrDataUrl}
            alt=""
            width={S.qrPx}
            height={S.qrPx}
            style={{ width: x(S.qrPx), height: "auto", aspectRatio: "1" }}
          />
        </div>
      </div>
    </div>
  );
}