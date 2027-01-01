import React from "react";
import { ImageResponse } from "next/og";
import fs from "fs";
import { googleFontTtf } from "@/lib/brand/google-font";
import { cardMapSvg } from "@/lib/countries/card-map";
import { COPIES, type Lang } from "@/lib/countries/copy";
import { countryFlag, countryName } from "@/lib/countries/list";
import { countryPhotoAbsPath, countryPhotoPath } from "@/lib/countries/country-photos";
import {
  countryMarkDimensions,
  DEFAULT_MARK_STATS,
  type CountryMarkFormat,
  type CountryMarkStats,
} from "@/lib/countries/country-mark-types";
import { countryMarkCardQrUrl, COUNTRIES_BOT_HANDLE } from "@/lib/countries/map-landing";
import { qrMatrix } from "@/lib/countries/qr";
import { publicSiteUrl } from "@/lib/site-url";

const FONT = { en: "Schibsted Grotesk", ru: "Onest" } as const;
const INK = "#0F2A57";
const SEA = "#1D4E9E";
const PICKED = "#F5C542";
const LAND = "#4774BA";

const dataUrl = (buf: Buffer, mime: string) => `data:${mime};base64,${buf.toString("base64")}`;

function qrPng(link: string, px: number) {
  const grid = qrMatrix(link);
  const n = grid.length + 8;
  const cells = grid.flatMap((row, r) => row.flatMap((dark, c) => (dark ? [`M${c + 4} ${r + 4}h1v1h-1z`] : []))).join("");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${px}" height="${px}" viewBox="0 0 ${n} ${n}" shape-rendering="crispEdges"><rect width="${n}" height="${n}" fill="#fff"/><path d="${cells}" fill="${INK}"/></svg>`;
  return import("sharp").then(({ default: sharp }) => sharp(Buffer.from(svg)).png().toBuffer());
}

async function photoPngFromWebPath(webPath: string, maxW: number, maxH: number): Promise<Buffer | null> {
  const { default: sharp } = await import("sharp");
  const resize = (input: Buffer) => sharp(input).resize(maxW, maxH, { fit: "cover" }).png().toBuffer();
  const abs = countryPhotoAbsPath(webPath);
  try {
    if (fs.existsSync(abs)) return resize(fs.readFileSync(abs));
  } catch {
    /* fallback to CDN */
  }
  const origin = process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : publicSiteUrl();
  const url = `${origin}${webPath}`;
  try {
    const res = await fetch(url, { cache: "force-cache" });
    if (!res.ok) return null;
    return resize(Buffer.from(await res.arrayBuffer()));
  } catch {
    return null;
  }
}

async function mapPng(code: string, w: number, h: number, area: { x: number; y: number; w: number; h: number }) {
  const { default: sharp } = await import("sharp");
  const svg = cardMapSvg([code], w, h, area, { sea: SEA, land: LAND, picked: PICKED });
  return sharp(Buffer.from(svg)).png().toBuffer();
}

function nameFontSize(name: string, story: boolean, square: boolean): number {
  const len = name.length;
  if (square) return len > 26 ? 40 : len > 18 ? 48 : 56;
  if (!story) return len > 26 ? 32 : len > 18 ? 40 : 46;
  return len > 32 ? 44 : len > 22 ? 56 : len > 16 ? 64 : 72;
}

/** Unlock celebration card: photo/map, country #n, totals, stranger CTA + QR. */
export async function renderCountryMarkCard(
  code: string,
  lang: Lang,
  format: CountryMarkFormat,
  stats: CountryMarkStats = DEFAULT_MARK_STATS
): Promise<Buffer> {
  const { w, h } = countryMarkDimensions(format);
  const copy = COPIES[lang];
  const story = format === "story";
  const square = format === "square";
  const wide = format === "wide";
  const name = countryName(code, lang);
  const flag = countryFlag(code);
  const photoVariant = format === "square" ? "square" : format === "story" ? "story" : "wide";
  const photo = countryPhotoPath(code, photoVariant) ?? countryPhotoPath(code, "story");
  const title = copy.countryUnlockedTitle;
  const ordinalLabel = copy.countryOrdinal(stats.ordinal);
  const statsLine = copy.countryMarkTotals(stats.total, stats.continents);
  const cta = copy.countryMarkCta;
  const qrLink = countryMarkCardQrUrl(lang);

  const photoHeight = story ? 720 : square ? 540 : 0;
  const mapArea = story
    ? { x: 70, y: photo ? 1120 : 720, w: 940, h: photo ? 520 : 920 }
    : square
      ? { x: 80, y: photo ? 560 : 320, w: 920, h: photo ? 420 : 640 }
      : { x: photo ? 640 : 520, y: 48, w: photo ? 520 : 640, h: 520 };

  const [map, photoPng, qr] = await Promise.all([
    mapPng(code, w, h, mapArea),
    photo ? photoPngFromWebPath(photo, w, photoHeight || h) : Promise.resolve(null),
    qrPng(qrLink, story ? 220 : square ? 180 : 140),
  ]);

  const glyphs = `${title}${ordinalLabel}${name}${flag}${statsLine}${cta}${COUNTRIES_BOT_HANDLE}${copy.mapAsk}`;
  const [heavy, bold] = await Promise.all([
    googleFontTtf(FONT[lang], 800, glyphs),
    googleFontTtf(FONT[lang], 700, glyphs),
  ]);
  const fonts = [
    heavy && { name: "Card", data: heavy, weight: 800 as const, style: "normal" as const },
    bold && { name: "Card", data: bold, weight: 700 as const, style: "normal" as const },
  ].filter((f): f is Exclude<typeof f, null | false> => Boolean(f));

  const nameSize = nameFontSize(name, story, square);
  const textLeft = story || square ? 70 : photo ? 600 : 56;
  const textTop = story ? (photo ? 760 : 120) : square ? (photo ? 580 : 100) : 48;
  const textWidth = story || square ? 940 : photo ? 560 : 480;

  const image = new ImageResponse(
    (
      <div
        style={{
          width: w,
          height: h,
          display: "flex",
          position: "relative",
          fontFamily: "Card",
          color: "#FFFFFF",
          background: SEA,
        }}
      >
        {photo && photoPng && (story || square) && (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={dataUrl(photoPng, "image/png")}
              alt=""
              width={w}
              height={photoHeight}
              style={{ position: "absolute", top: 0, left: 0 }}
            />
            <div
              style={{
                position: "absolute",
                top: 0,
                left: 0,
                width: w,
                height: photoHeight,
                background: "rgba(29,78,158,0.5)",
              }}
            />
          </>
        )}
        {photo && photoPng && wide && (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={dataUrl(photoPng, "image/png")} alt="" width={560} height={h} style={{ position: "absolute", top: 0, left: 0 }} />
            <div style={{ position: "absolute", top: 0, left: 0, width: 560, height: h, background: "rgba(29,78,158,0.45)" }} />
          </>
        )}
        <div
          style={{
            position: "absolute",
            left: mapArea.x,
            top: mapArea.y,
            width: mapArea.w,
            height: mapArea.h,
            display: "flex",
            overflow: "hidden",
            borderRadius: story || square ? 24 : 16,
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={dataUrl(map, "image/png")}
            alt=""
            width={w}
            height={h}
            style={{ position: "absolute", left: -mapArea.x, top: -mapArea.y }}
          />
        </div>
        <div
          style={{
            position: "absolute",
            left: textLeft,
            top: textTop,
            width: textWidth,
            display: "flex",
            flexDirection: "column",
          }}
        >
          <div style={{ display: "flex", fontSize: story ? 40 : square ? 32 : 26, opacity: 0.92 }}>{title}</div>
          <div style={{ display: "flex", fontWeight: 800, fontSize: story ? 120 : square ? 88 : 64, lineHeight: 0.95, letterSpacing: "-0.04em", marginTop: story ? 8 : 6 }}>
            {ordinalLabel}
          </div>
          <div style={{ display: "flex", alignItems: "center", marginTop: story ? 12 : 8 }}>
            <div style={{ display: "flex", fontSize: story ? 72 : square ? 52 : 48, marginRight: story ? 16 : 10 }}>{flag}</div>
            <div style={{ display: "flex", fontWeight: 800, fontSize: nameSize, lineHeight: 1.02, letterSpacing: "-0.03em" }}>{name}</div>
          </div>
          <div style={{ display: "flex", fontSize: story ? 36 : square ? 28 : 24, marginTop: story ? 16 : 10, opacity: 0.95 }}>{statsLine}</div>
        </div>
        <div
          style={{
            position: "absolute",
            left: textLeft,
            right: story || square ? 70 : 48,
            bottom: story ? 100 : square ? 56 : 40,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-end",
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", width: story ? 720 : square ? 760 : 720 }}>
            <div style={{ display: "flex", fontWeight: 800, fontSize: story ? 40 : square ? 32 : 28, lineHeight: 1.08 }}>{cta}</div>
            <div style={{ display: "flex", fontSize: story ? 34 : square ? 28 : 24, marginTop: 10, opacity: 0.95 }}>{COUNTRIES_BOT_HANDLE}</div>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={dataUrl(qr, "image/png")} alt="" width={story ? 220 : square ? 180 : 140} height={story ? 220 : square ? 180 : 140} />
        </div>
        {!photo && !square && (
          <div
            style={{
              position: "absolute",
              right: story ? 70 : 56,
              bottom: story ? 360 : 44,
              display: "flex",
              fontSize: story ? 100 : 72,
              opacity: 0.35,
              color: PICKED,
            }}
          >
            {flag}
          </div>
        )}
      </div>
    ),
    { width: w, height: h, ...(fonts.length ? { fonts } : {}) }
  );

  const { default: sharp } = await import("sharp");
  return sharp(Buffer.from(await image.arrayBuffer())).jpeg({ quality: 90, chromaSubsampling: "4:4:4" }).toBuffer();
}

export { countryMarkImageUrl } from "@/lib/countries/country-mark-url";