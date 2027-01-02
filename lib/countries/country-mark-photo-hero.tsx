import React from "react";
import type { Lang } from "@/lib/countries/copy";
import { countryFlag, countryName } from "@/lib/countries/list";
import type { CountryMarkStats } from "@/lib/countries/country-mark-types";
import { COUNTRIES_BOT_HANDLE } from "@/lib/countries/map-landing";
import {
  countryMarkNameSize,
  markCanvas,
  markPhotoGradientPx,
  markPhotoHeroGradient,
  markCardTextShadow,
  type MarkCanvas,
} from "@/lib/countries/country-mark-layout";

export type CountryMarkPhotoHeroSize = (px: number, axis: "w" | "h") => string;

export type CountryMarkPhotoHeroProps = {
  code: string;
  lang: Lang;
  stats: CountryMarkStats;
  format: "story" | "square";
  photoSrc: string;
  qrSrc: string;
  ordinalLabel: string;
  statsLine: string;
  ctaShort: string;
  size: CountryMarkPhotoHeroSize;
  fontFamily: string;
  /** Canvas pixel size (Satori) or container fills parent (preview). */
  width: number | string;
  height: number | string;
  onPhotoError?: () => void;
};

const heroTextShadow = markCardTextShadow;

/** Satori-safe stacked shadow (CSS text-shadow alone is ignored by OG). */
function MarkHeroText({ text, style }: { text: string; style: React.CSSProperties }) {
  const offsets: Array<readonly [number, number]> = (() => {
    const pts: Array<readonly [number, number]> = [];
    for (const r of [1, 2, 3, 4, 5, 6] as const) {
      pts.push([0, r], [0, -r], [r, 0], [-r, 0], [r, r], [r, -r], [-r, r], [-r, -r]);
    }
    return pts;
  })();
  return (
    <div style={{ position: "relative", display: "flex" }}>
      {offsets.map(([dx, dy]) => (
        <div
          key={`${dx},${dy}`}
          style={{
            ...style,
            position: "absolute",
            left: dx,
            top: dy,
            color: "#000000",
            display: "flex",
          }}
        >
          {text}
        </div>
      ))}
      <div style={{ ...style, color: "#FFFFFF", textShadow: heroTextShadow, display: "flex" }}>{text}</div>
    </div>
  );
}

/** Shared PT-style photo hero — same DOM/CSS for in-app preview and Satori export. */
export function CountryMarkPhotoHeroCard({
  code,
  lang,
  stats: _stats,
  format,
  photoSrc,
  qrSrc,
  ordinalLabel,
  statsLine,
  ctaShort,
  size,
  fontFamily,
  width,
  height,
  onPhotoError,
}: CountryMarkPhotoHeroProps) {
  const S: MarkCanvas = markCanvas(format);
  const story = format === "story";
  const name = countryName(code, lang);
  const nameSize = countryMarkNameSize(name, story);
  const bandH = size(markPhotoGradientPx(format), "h");
  const flag = countryFlag(code);

  return (
    <div
      style={{
        width,
        height,
        position: "relative",
        display: "flex",
        overflow: "hidden",
        fontFamily,
        color: "#FFFFFF",
        background: "#0a1628",
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={photoSrc}
        alt=""
        width={S.w}
        height={S.h}
        onError={onPhotoError}
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
        }}
      />
      <div
        style={{
          pointerEvents: "none",
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          height: bandH,
          background: markPhotoHeroGradient,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: size(S.textLeft, "w"),
          bottom: size(S.footerBottom + S.textBlockOffset, "h"),
          width: size(S.textWidth, "w"),
          display: "flex",
          flexDirection: "column",
        }}
      >
        <MarkHeroText
          text={ordinalLabel}
          style={{
            fontWeight: 800,
            fontSize: size(S.ordinalSize, "w"),
            lineHeight: 0.95,
            letterSpacing: "-0.04em",
          }}
        />
        <div style={{ display: "flex", alignItems: "center", marginTop: size(8, "h") }}>
          <div style={{ display: "flex", fontSize: size(S.flagSize, "w"), marginRight: size(12, "w") }}>{flag}</div>
          <MarkHeroText
            text={name}
            style={{
              fontWeight: 800,
              fontSize: size(nameSize, "w"),
              lineHeight: 1.02,
              letterSpacing: "-0.03em",
            }}
          />
        </div>
        <MarkHeroText
          text={statsLine}
          style={{
            fontWeight: 700,
            fontSize: size(S.statsSize, "w"),
            marginTop: size(10, "h"),
            opacity: 0.98,
          }}
        />
      </div>
      <div
        style={{
          position: "absolute",
          left: size(S.textLeft, "w"),
          right: size(S.padRight, "w"),
          bottom: size(S.footerBottom, "h"),
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-end",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", width: size(S.footerTextWidth, "w") }}>
          <MarkHeroText
            text={ctaShort}
            style={{
              fontWeight: 800,
              fontSize: size(S.ctaSize, "w"),
              lineHeight: 1.08,
            }}
          />
          <MarkHeroText
            text={COUNTRIES_BOT_HANDLE}
            style={{
              fontWeight: 700,
              fontSize: size(S.handleSize, "w"),
              marginTop: size(8, "h"),
              opacity: 0.95,
            }}
          />
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={qrSrc}
          alt=""
          width={S.qrPx}
          height={S.qrPx}
          style={{ width: size(S.qrPx, "w"), height: size(S.qrPx, "w") }}
        />
      </div>
    </div>
  );
}