import React from "react";
import { ImageResponse } from "next/og";
import fs from "fs";
import { googleFontTtf } from "@/lib/brand/google-font";
import { cardMapSvg } from "@/lib/countries/card-map";
import { COPIES, type Lang } from "@/lib/countries/copy";
import { countryFlag, countryName } from "@/lib/countries/list";
import { countryMarkShareText, countryPhotoAbsPath, countryPhotoPath } from "@/lib/countries/country-photos";
import { publicSiteUrl } from "@/lib/site-url";
import type { CardFormat } from "@/lib/countries/card-image";

const SIZE = { story: { w: 1080, h: 1920 }, wide: { w: 1200, h: 630 } } as const;
const FONT = { en: "Schibsted Grotesk", ru: "Onest" } as const;
const INK = "#0F2A57";
const SEA = "#1D4E9E";
const PICKED = "#F5C542";
const LAND = "#4774BA";

const dataUrl = (buf: Buffer, mime: string) => `data:${mime};base64,${buf.toString("base64")}`;

async function mapPng(code: string, w: number, h: number, area: { x: number; y: number; w: number; h: number }) {
  const { default: sharp } = await import("sharp");
  const svg = cardMapSvg([code], w, h, area, { sea: SEA, land: LAND, picked: PICKED });
  return sharp(Buffer.from(svg)).png().toBuffer();
}

/** Single-country celebration card: repo photo when present, otherwise map + flag. */
export async function renderCountryMarkCard(code: string, lang: Lang, format: CardFormat): Promise<Buffer> {
  const { w, h } = SIZE[format];
  const copy = COPIES[lang];
  const story = format === "story";
  const name = countryName(code, lang);
  const flag = countryFlag(code);
  const photo = countryPhotoPath(code);
  const title = lang === "ru" ? "Новая страна на карте" : "New on my map";
  const question = copy.mapAsk;

  const mapArea = story
    ? { x: 70, y: photo ? 1120 : 720, w: 940, h: photo ? 520 : 920 }
    : { x: photo ? 640 : 520, y: 48, w: photo ? 520 : 640, h: 520 };

  const [map, photoPng] = await Promise.all([
    mapPng(code, w, h, mapArea),
    photo
      ? import("sharp").then(async ({ default: sharp }) => {
          const raw = fs.readFileSync(countryPhotoAbsPath(photo));
          return sharp(raw).png().toBuffer();
        })
      : Promise.resolve(null),
  ]);

  const glyphs = `${title}${name}${flag}${question}${copy.makeYours}`;
  const [heavy, bold] = await Promise.all([
    googleFontTtf(FONT[lang], 800, glyphs),
    googleFontTtf(FONT[lang], 700, glyphs),
  ]);
  const fonts = [
    heavy && { name: "Card", data: heavy, weight: 800 as const, style: "normal" as const },
    bold && { name: "Card", data: bold, weight: 700 as const, style: "normal" as const },
  ].filter((f): f is Exclude<typeof f, null | false> => Boolean(f));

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
        {photo && photoPng && story && (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={dataUrl(photoPng, "image/png")} alt="" width={w} height={720} style={{ position: "absolute", top: 0, left: 0 }} />
            <div style={{ position: "absolute", top: 0, left: 0, width: w, height: 720, background: "rgba(29,78,158,0.55)" }} />
          </>
        )}
        {photo && photoPng && !story && (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={dataUrl(photoPng, "image/png")} alt="" width={560} height={h} style={{ position: "absolute", top: 0, left: 0 }} />
            <div style={{ position: "absolute", top: 0, left: 0, width: 560, height: h, background: "rgba(29,78,158,0.45)" }} />
          </>
        )}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={dataUrl(map, "image/png")}
          alt=""
          width={w}
          height={h}
          style={{ position: "absolute", top: 0, left: 0, opacity: photo ? 0.92 : 1 }}
        />
        <div
          style={{
            position: "absolute",
            left: story ? 70 : photo ? 600 : 56,
            top: story ? (photo ? 760 : 120) : 48,
            width: story ? 940 : photo ? 560 : 480,
            display: "flex",
            flexDirection: "column",
          }}
        >
          <div style={{ display: "flex", fontSize: story ? 44 : 28, opacity: 0.92 }}>{title}</div>
          <div style={{ display: "flex", alignItems: "center", marginTop: story ? 16 : 8 }}>
            <div style={{ display: "flex", fontSize: story ? 96 : 56, marginRight: story ? 20 : 12 }}>{flag}</div>
            <div style={{ display: "flex", fontWeight: 800, fontSize: story ? 72 : 46, lineHeight: 1.02, letterSpacing: "-0.03em" }}>{name}</div>
          </div>
          <div style={{ display: "flex", fontSize: story ? 52 : 32, fontWeight: 800, marginTop: story ? 28 : 16, lineHeight: 1.1 }}>
            {question}
          </div>
          <div style={{ display: "flex", fontSize: story ? 34 : 22, marginTop: story ? 22 : 12, opacity: 0.9 }}>{copy.makeYours}</div>
        </div>
        {!photo && (
          <div
            style={{
              position: "absolute",
              right: story ? 70 : 56,
              bottom: story ? 140 : 44,
              display: "flex",
              fontSize: story ? 120 : 72,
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

export function countryMarkImageUrl(code: string, lang: Lang, format: CardFormat): string {
  return `${publicSiteUrl()}/api/og/countries/mark/${code}.jpg?format=${format}&lang=${lang}`;
}