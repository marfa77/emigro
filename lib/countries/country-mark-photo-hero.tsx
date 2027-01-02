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
  markHeroTextShadowBrowser,
  type MarkCanvas,
} from "@/lib/countries/country-mark-layout";

export type CountryMarkPhotoHeroSize = (px: number, axis: "w" | "h") => string;

/** `browser` = CSS text-shadow; `export` = Satori soft shadow copies (Node only). */
export type MarkPhotoHeroTextRender = "browser" | "export";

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
  width: number | string;
  height: number | string;
  textRender?: MarkPhotoHeroTextRender;
  heroGradient?: string;
  onPhotoError?: () => void;
};

/** Satori-only — few scaled offsets (no 48-copy ring). */
const EXPORT_SOFT_SHADOW: ReadonlyArray<readonly [number, number, number]> = [
  [0, 1, 0.38],
  [0, 2, 0.35],
  [1, 2, 0.32],
  [-1, 2, 0.3],
];

function useCssTextShadow(textRender: MarkPhotoHeroTextRender): boolean {
  if (typeof window !== "undefined") return true;
  return textRender !== "export";
}

function MarkHeroText({
  text,
  style,
  size,
  textRender,
}: {
  text: string;
  style: React.CSSProperties;
  size: CountryMarkPhotoHeroSize;
  textRender: MarkPhotoHeroTextRender;
}) {
  if (useCssTextShadow(textRender)) {
    return (
      <div
        style={{
          ...style,
          position: "relative",
          zIndex: 1,
          display: "flex",
          color: "#FFFFFF",
          textShadow: markHeroTextShadowBrowser,
        }}
      >
        {text}
      </div>
    );
  }

  return (
    <div style={{ position: "relative", display: "flex" }}>
      <div style={{ position: "absolute", inset: 0, display: "flex", pointerEvents: "none" }}>
        {EXPORT_SOFT_SHADOW.map(([dx, dy, alpha]) => (
          <div
            key={`${dx},${dy},${alpha}`}
            style={{
              ...style,
              position: "absolute",
              left: size(dx, "w"),
              top: size(dy, "h"),
              color: `rgba(0,0,0,${alpha})`,
              display: "flex",
            }}
          >
            {text}
          </div>
        ))}
      </div>
      <div
        style={{
          ...style,
          position: "relative",
          display: "flex",
          color: "#FFFFFF",
        }}
      >
        {text}
      </div>
    </div>
  );
}

/** Shared photo hero — preview and Satori export (split text shadow path). */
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
  textRender = "browser",
  heroGradient = markPhotoHeroGradient,
  onPhotoError,
}: CountryMarkPhotoHeroProps) {
  const S: MarkCanvas = markCanvas(format);
  const story = format === "story";
  const name = countryName(code, lang);
  const nameSize = countryMarkNameSize(name, story);
  const bandH = size(markPhotoGradientPx(format), "h");
  const flag = countryFlag(code);
  const textProps = { size, textRender };
  const cssOnly = useCssTextShadow(textRender);
  const textLayerZ = cssOnly ? 2 : undefined;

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
          background: heroGradient,
        }}
      />
      <div
        style={{
          position: "absolute",
          ...(textLayerZ != null ? { zIndex: textLayerZ } : {}),
          left: size(S.textLeft, "w"),
          bottom: size(S.footerBottom + S.textBlockOffset, "h"),
          width: size(S.textWidth, "w"),
          display: "flex",
          flexDirection: "column",
        }}
      >
        <MarkHeroText
          text={ordinalLabel}
          {...textProps}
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
            {...textProps}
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
          {...textProps}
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
          ...(textLayerZ != null ? { zIndex: textLayerZ } : {}),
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
            {...textProps}
            style={{
              fontWeight: 800,
              fontSize: size(S.ctaSize, "w"),
              lineHeight: 1.08,
            }}
          />
          <MarkHeroText
            text={COUNTRIES_BOT_HANDLE}
            {...textProps}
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