import React from "react";
import { ImageResponse } from "next/og";
import fs from "fs";
import { countryMarkFontData } from "@/lib/countries/country-mark-fonts";
import { cardMapSvg } from "@/lib/countries/card-map";
import { COPIES, type Lang } from "@/lib/countries/copy";
import { countryFlag, countryName } from "@/lib/countries/list";
import { countryPhotoAbsPath, countryPhotoPath } from "@/lib/countries/country-photos";
import {
  countryMarkDimensions,
  DEFAULT_MARK_STATS,
  type CountryMarkFormat,
  type CountryMarkStats,
  type CountryMarkVariant,
} from "@/lib/countries/country-mark-types";
import { countryMarkCardQrUrl, COUNTRIES_BOT_HANDLE } from "@/lib/countries/map-landing";
import { qrMatrix } from "@/lib/countries/qr";
import { publicSiteUrl } from "@/lib/site-url";
import {
  countryMarkNameSize,
  markCanvas,
  markPhotoGradientPx,
  markPhotoHeroGradientCss,
  markPhotoTextBlockScrimBox,
  markPhotoTitleSampleRegion,
  type MarkPhotoGradientProfile,
  type CountryMarkCardProfile,
} from "@/lib/countries/country-mark-layout";
import {
  MARK_TITLE_CONTRAST_MIN,
  measureCountryMarkTitleContrast,
} from "@/lib/countries/country-mark-contrast";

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

/** Resize hero for satori — JPEG embed is faster than PNG for large photos. */
async function photoRasterFromWebPath(webPath: string, maxW: number, maxH: number): Promise<{ buf: Buffer; mime: "image/jpeg" } | null> {
  const { default: sharp } = await import("sharp");
  const resize = (input: Buffer) =>
    sharp(input).resize(maxW, maxH, { fit: "cover", position: "attention" }).jpeg({ quality: 88, mozjpeg: true }).toBuffer();
  const abs = countryPhotoAbsPath(webPath);
  try {
    if (fs.existsSync(abs)) return { buf: await resize(fs.readFileSync(abs)), mime: "image/jpeg" };
  } catch {
    /* fallback to CDN */
  }
  const url = `${publicSiteUrl()}${webPath}`;
  try {
    const res = await fetch(url, { cache: "force-cache" });
    if (!res.ok) return null;
    return { buf: await resize(Buffer.from(await res.arrayBuffer())), mime: "image/jpeg" };
  } catch {
    return null;
  }
}

async function mapPng(code: string, w: number, h: number, area: { x: number; y: number; w: number; h: number }) {
  const { default: sharp } = await import("sharp");
  const svg = cardMapSvg([code], w, h, area, { sea: SEA, land: LAND, picked: PICKED });
  return sharp(Buffer.from(svg)).png().toBuffer();
}

function wideNameFontSize(name: string): number {
  const len = name.length;
  return len > 26 ? 32 : len > 18 ? 40 : 46;
}



export type CountryMarkRenderResult = {
  buffer: Buffer;
  contentType: "image/jpeg" | "image/webp";
  profile?: CountryMarkCardProfile;
};

/** Unlock celebration card: iconic photo hero, optional map only without photo. */
export async function renderCountryMarkCard(
  code: string,
  lang: Lang,
  format: CountryMarkFormat,
  stats: CountryMarkStats = DEFAULT_MARK_STATS,
  variant: CountryMarkVariant = "full",
  withProfile = false
): Promise<CountryMarkRenderResult> {
  const t0 = performance.now();
  let photoMs = 0;
  let mapMs = 0;
  let qrMs = 0;
  let satoriMs = 0;
  const preview = variant === "preview";
  const { w, h } = countryMarkDimensions(format, false);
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
  const qrPx = story || square ? markCanvas(format).qrPx : 140;

  const hasPhoto = Boolean(photo);
  const mapArea = story
    ? { x: 70, y: 720, w: 940, h: 920 }
    : square
      ? { x: 80, y: 320, w: 920, h: 640 }
      : { x: 520, y: 48, w: 640, h: 520 };

  const mapStart = performance.now();
  const photoStart = performance.now();
  const qrStart = performance.now();
  const [map, photoRaster, qr] = await Promise.all([
    hasPhoto
      ? Promise.resolve(null)
      : mapPng(code, w, h, mapArea).then((buf) => {
          mapMs = Math.round(performance.now() - mapStart);
          return buf;
        }),
    photo
      ? photoRasterFromWebPath(photo, w, h).then((r) => {
          photoMs = Math.round(performance.now() - photoStart);
          return r;
        })
      : Promise.resolve(null),
    qrPng(qrLink, qrPx).then((buf) => {
      qrMs = Math.round(performance.now() - qrStart);
      return buf;
    }),
  ]);
  const photoPng = photoRaster?.buf ?? null;
  const photoMime = photoRaster?.mime ?? "image/png";

  const heavy = countryMarkFontData(lang, 800);
  const bold = countryMarkFontData(lang, 700);
  const fonts = [
    heavy && { name: "Card", data: heavy, weight: 800 as const, style: "normal" as const },
    bold && { name: "Card", data: bold, weight: 700 as const, style: "normal" as const },
  ].filter((f): f is Exclude<typeof f, null | false> => Boolean(f));

  const photoCanvas = story || square ? markCanvas(format) : null;
  const nameSize = story || square ? countryMarkNameSize(name, story) : wideNameFontSize(name);
  const textLeft = 70;
  const textWidth = story || square ? 940 : hasPhoto ? 560 : 480;
  const footerBottom = photoCanvas?.footerBottom ?? 40;
  /** Export uses the same default gradient as in-app preview; stronger passes only if needed for contrast. */
  const gradientProfiles: MarkPhotoGradientProfile[] = ["default", "strong", "max"];
  const satoriStart = performance.now();
  const { default: sharp } = await import("sharp");

  /** Photo cover only — gradients match {@link CountryMarkClientPreview} via Satori overlay divs. */
  async function heroPhotoCoverJpeg(): Promise<Buffer> {
    if (!photoPng) throw new Error("heroPhotoCoverJpeg: missing photo");
    return sharp(photoPng)
      .resize(w, h, { fit: "cover", position: "attention" })
      .jpeg({ quality: 88, mozjpeg: true })
      .toBuffer();
  }

  const renderMarkup = (heroBg: Buffer | null, gradProfile: MarkPhotoGradientProfile) => {
    const heroGrad = markPhotoHeroGradientCss(gradProfile);
    return (
      <div
        style={{
          width: w,
          height: h,
          display: "flex",
          position: "relative",
          fontFamily: "Card",
          color: "#FFFFFF",
          background: hasPhoto ? "#0a1628" : SEA,
        }}
      >
        {hasPhoto && heroBg && (story || square) && photoCanvas && (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={dataUrl(heroBg, "image/jpeg")}
              alt=""
              width={w}
              height={h}
              style={{ position: "absolute", top: 0, left: 0 }}
            />
            {(() => {
              const gh = markPhotoGradientPx(format as "story" | "square");
              const scrim = markPhotoTextBlockScrimBox(format as "story" | "square", nameSize);
              return (
                <>
                  <div
                    style={{
                      position: "absolute",
                      left: 0,
                      top: h - gh,
                      width: w,
                      height: gh,
                      background: heroGrad,
                    }}
                  />
                  <div
                    style={{
                      position: "absolute",
                      left: scrim.left,
                      top: h - scrim.height,
                      width: scrim.width,
                      height: scrim.height,
                      background: heroGrad,
                    }}
                  />
                </>
              );
            })()}
          </>
        )}
        {hasPhoto && photoPng && wide && (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={dataUrl(photoPng, photoMime)} alt="" width={620} height={h} style={{ position: "absolute", top: 0, left: 0 }} />
            <div
              style={{
                position: "absolute",
                left: 520,
                top: 0,
                width: 120,
                height: h,
                background: "linear-gradient(90deg, rgba(0,0,0,0) 0%, rgba(29,78,158,0.85) 100%)",
              }}
            />
            <div style={{ position: "absolute", left: 620, top: 0, width: w - 620, height: h, background: SEA }} />
          </>
        )}
        {!hasPhoto && map && (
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
            <img src={dataUrl(map, "image/png")} alt="" width={w} height={h} style={{ position: "absolute", left: -mapArea.x, top: -mapArea.y }} />
          </div>
        )}
        {(story || square) && hasPhoto && photoCanvas && (
          <div
            style={{
              position: "absolute",
              left: textLeft,
              bottom: footerBottom + photoCanvas.textBlockOffset,
              width: textWidth,
              display: "flex",
              flexDirection: "column",
            }}
          >
            <div
              style={{
                display: "flex",
                fontWeight: 800,
                fontSize: photoCanvas.ordinalSize,
                lineHeight: 0.95,
                letterSpacing: "-0.04em",
              }}
            >
              {ordinalLabel}
            </div>
            <div style={{ display: "flex", alignItems: "center", marginTop: 8 }}>
              <div style={{ display: "flex", fontSize: photoCanvas.flagSize, marginRight: 12 }}>{flag}</div>
              <div
                style={{
                  display: "flex",
                  fontWeight: 800,
                  fontSize: nameSize,
                  lineHeight: 1.02,
                  letterSpacing: "-0.03em",
                }}
              >
                {name}
              </div>
            </div>
            <div
              style={{
                display: "flex",
                fontWeight: 700,
                fontSize: photoCanvas.statsSize,
                marginTop: 10,
                opacity: 0.98,
              }}
            >
              {copy.countryMarkTotals(stats.total, stats.continents)}
            </div>
          </div>
        )}
        {!hasPhoto && (
          <div
            style={{
              position: "absolute",
              left: textLeft,
              top: story ? 120 : square ? 100 : 48,
              width: textWidth,
              display: "flex",
              flexDirection: "column",
            }}
          >
            <div style={{ display: "flex", fontSize: story ? 40 : square ? 32 : 26, opacity: 0.92 }}>{title}</div>
            <div
              style={{
                display: "flex",
                fontWeight: 800,
                fontSize: story ? 120 : square ? 88 : 64,
                lineHeight: 0.95,
                letterSpacing: "-0.04em",
                marginTop: 8,
              }}
            >
              {ordinalLabel}
            </div>
            <div style={{ display: "flex", alignItems: "center", marginTop: 12 }}>
              <div style={{ display: "flex", fontSize: story ? 72 : square ? 52 : 48, marginRight: 16 }}>{flag}</div>
              <div style={{ display: "flex", fontWeight: 800, fontSize: nameSize, lineHeight: 1.02, letterSpacing: "-0.03em" }}>{name}</div>
            </div>
            <div style={{ display: "flex", fontSize: story ? 36 : square ? 28 : 24, marginTop: 16, opacity: 0.95 }}>{statsLine}</div>
          </div>
        )}
        {wide && hasPhoto && (
          <div style={{ position: "absolute", left: 660, top: 48, width: 500, display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", fontSize: 26, opacity: 0.92 }}>{title}</div>
            <div style={{ display: "flex", fontWeight: 800, fontSize: 64, lineHeight: 0.95, marginTop: 6 }}>{ordinalLabel}</div>
            <div style={{ display: "flex", alignItems: "center", marginTop: 8 }}>
              <div style={{ display: "flex", fontSize: 48, marginRight: 10 }}>{flag}</div>
              <div style={{ display: "flex", fontWeight: 800, fontSize: nameSize }}>{name}</div>
            </div>
            <div style={{ display: "flex", fontSize: 24, marginTop: 10 }}>{statsLine}</div>
          </div>
        )}
        <div
          style={{
            position: "absolute",
            left: hasPhoto && wide ? 660 : textLeft,
            right: story || square ? 70 : 48,
            bottom: footerBottom,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-end",
          }}
        >
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              width: photoCanvas?.footerTextWidth ?? (story ? 720 : square ? 760 : 720),
            }}
          >
            <div
              style={{
                display: "flex",
                fontWeight: 800,
                fontSize: photoCanvas?.ctaSize ?? (story ? 40 : square ? 32 : 28),
                lineHeight: 1.08,
              }}
            >
              {(story || square) && hasPhoto ? copy.countryMarkCtaShort : cta}
            </div>
            <div
              style={{
                display: "flex",
                fontWeight: 700,
                fontSize: photoCanvas?.handleSize ?? (story ? 34 : square ? 28 : 24),
                marginTop: 8,
                opacity: 0.95,
              }}
            >
              {COUNTRIES_BOT_HANDLE}
            </div>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={dataUrl(qr, "image/png")}
            alt=""
            width={photoCanvas?.qrPx ?? (story ? 220 : square ? 180 : 140)}
            height={photoCanvas?.qrPx ?? (story ? 220 : square ? 180 : 140)}
          />
        </div>
      </div>
    );
  };

  /** Darken only the title-glyph sample band when overlays still miss 4.5:1 (not a full-width export band). */
  async function softenTitleBackdropForContrast(src: Buffer): Promise<Buffer> {
    if (!(hasPhoto && (story || square))) return src;
    const region = markPhotoTitleSampleRegion(format as "story" | "square", lang);
    const pad = 12;
    const left = Math.max(0, region.left - pad);
    const top = Math.max(0, region.top - pad);
    const right = Math.min(w, region.left + region.width + pad);
    const bottom = Math.min(h, region.top + region.height + pad);
    const { data, info } = await sharp(src).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    for (let y = top; y < bottom; y++) {
      for (let x = left; x < right; x++) {
        const i = (y * info.width + x) * info.channels;
        const r = data[i]!;
        const g = data[i + 1]!;
        const b = data[i + 2]!;
        const max = Math.max(r, g, b);
        if (max > 220) continue;
        const k = 0.22;
        data[i] = Math.round(r * k);
        data[i + 1] = Math.round(g * k);
        data[i + 2] = Math.round(b * k);
      }
    }
    return sharp(data, {
      raw: { width: info.width, height: info.height, channels: info.channels },
    })
      .png()
      .toBuffer();
  }

  const heroPhotoJpeg =
    hasPhoto && (story || square) ? await heroPhotoCoverJpeg() : null;
  let raster = Buffer.alloc(0);
  for (let passIdx = 0; passIdx < gradientProfiles.length; passIdx++) {
    const profile = gradientProfiles[passIdx]!;
    const image = new ImageResponse(renderMarkup(heroPhotoJpeg, profile), {
      width: w,
      height: h,
      ...(fonts.length ? { fonts } : {}),
    });
    raster = Buffer.from(await image.arrayBuffer());
    if (!(hasPhoto && (story || square))) break;
    let jpegProbe = await sharp(raster).jpeg({ quality: 84, mozjpeg: true }).toBuffer();
    let probe = await measureCountryMarkTitleContrast(jpegProbe, format as "story" | "square", lang);
    if (probe.p5 >= MARK_TITLE_CONTRAST_MIN) break;
    if (profile === "max" && probe.p5 < MARK_TITLE_CONTRAST_MIN) {
      for (let n = 0; n < 3 && probe.below > 0.001; n++) {
        raster = Buffer.from(await softenTitleBackdropForContrast(raster));
        jpegProbe = await sharp(raster).jpeg({ quality: 84, mozjpeg: true }).toBuffer();
        probe = await measureCountryMarkTitleContrast(jpegProbe, format as "story" | "square", lang);
      }
    }
    if (probe.p5 >= MARK_TITLE_CONTRAST_MIN) break;
  }
  satoriMs = Math.round(performance.now() - satoriStart);

  const encodeStart = performance.now();
  let pipeline = sharp(raster);
  if (preview) {
    const { w: pw, h: ph } = countryMarkDimensions(format, true);
    pipeline = pipeline.resize(pw, ph, { fit: "fill" });
    const buffer = await pipeline.webp({ quality: 82, effort: 4 }).toBuffer();
    const encodeMs = Math.round(performance.now() - encodeStart);
    const totalMs = Math.round(performance.now() - t0);
    const result: CountryMarkRenderResult = { buffer, contentType: "image/webp" };
    if (withProfile) result.profile = { photoMs, qrMs, mapMs, satoriMs, encodeMs, totalMs };
    return result;
  }
  const buffer = await pipeline.jpeg({ quality: 84, mozjpeg: true }).toBuffer();
  const encodeMs = Math.round(performance.now() - encodeStart);
  const totalMs = Math.round(performance.now() - t0);
  const result: CountryMarkRenderResult = { buffer, contentType: "image/jpeg" };
  if (withProfile) result.profile = { photoMs, qrMs, mapMs, satoriMs, encodeMs, totalMs };
  return result;
}

export { countryMarkImageUrl } from "@/lib/countries/country-mark-url";