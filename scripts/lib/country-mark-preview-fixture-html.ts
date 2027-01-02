import path from "path";
import { COPIES, type Lang } from "../../lib/countries/copy";
import {
  MARK_STORY,
  countryMarkNameSize,
  countryMarkQrSvg,
  markCqh,
  markCqw,
  markPhotoGradientPx,
  markPhotoHeroGradient,
  markPhotoTextBlockScrimBox,
  MARK_SQUARE,
} from "../../lib/countries/country-mark-layout";
import { countryMarkCardQrUrl, COUNTRIES_BOT_HANDLE } from "../../lib/countries/map-landing";
import { countryFlag, countryName } from "../../lib/countries/list";
import { qrMatrix } from "../../lib/countries/qr";
import type { CountryMarkStats } from "../../lib/countries/country-mark-types";

type PreviewFormat = "story" | "square";

function fontFaces(): string {
  const dir = path.join(process.cwd(), "assets/countries-mark-fonts");
  const sch = path.join(dir, "Schibsted-Grotesk-700.ttf");
  const sch8 = path.join(dir, "Schibsted-Grotesk-800.ttf");
  const on7 = path.join(dir, "Onest-700.ttf");
  const on8 = path.join(dir, "Onest-800.ttf");
  return `
@font-face{font-family:Card-en;font-weight:700;src:url('file://${sch}')}
@font-face{font-family:Card-en;font-weight:800;src:url('file://${sch8}')}
@font-face{font-family:Card-ru;font-weight:700;src:url('file://${on7}')}
@font-face{font-family:Card-ru;font-weight:800;src:url('file://${on8}')}`;
}

/** 1080×1920 HTML mirror of CountryMarkClientPreview for Playwright screenshots. */
export function countryMarkPreviewFixtureHtml(
  code: string,
  lang: Lang,
  stats: CountryMarkStats,
  photoFileUrl: string,
  previewFormat: PreviewFormat = "story"
): string {
  const S = previewFormat === "square" ? MARK_SQUARE : MARK_STORY;
  const format = previewFormat;
  const copy = COPIES[lang];
  const name = countryName(code, lang);
  const nameSize = countryMarkNameSize(name, previewFormat === "story");
  const textScrim = markPhotoTextBlockScrimBox(format, nameSize);
  const qrLink = countryMarkCardQrUrl(lang);
  const qrSvg = countryMarkQrSvg(qrLink, S.qrPx, qrMatrix(qrLink));
  const qr = `data:image/svg+xml,${encodeURIComponent(qrSvg)}`;
  const ordinalLabel = copy.countryOrdinal(stats.ordinal);
  const statsLine = copy.countryMarkTotals(stats.total, stats.continents);
  const fam = lang === "ru" ? "Card-ru" : "Card-en";
  const x = (px: number) => markCqw(px, S.w);
  const y = (px: number) => markCqh(px, S.h);

  return `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
  ${fontFaces()}
  *{margin:0;padding:0;box-sizing:border-box}
  body{background:#111}
  .card{width:${S.w}px;height:${S.h}px;position:relative;overflow:hidden;font-family:${fam},system-ui,sans-serif;color:#fff;background:#0a1628;container-type:size}
  .photo{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
  .band{position:absolute;left:0;right:0;bottom:0;height:${y(markPhotoGradientPx(format))};background:${markPhotoHeroGradient}}
  .textScrim{position:absolute;bottom:0;left:${x(textScrim.left)};width:${x(textScrim.width)};height:${y(textScrim.height)};background:${markPhotoHeroGradient}}
  .text{position:absolute;left:${x(S.textLeft)};bottom:${y(S.footerBottom + S.textBlockOffset)};width:${x(S.textWidth)};display:flex;flex-direction:column}
  .ord{font-weight:800;font-size:${x(S.ordinalSize)};line-height:.95;letter-spacing:-.04em}
  .nameRow{display:flex;align-items:center;margin-top:${y(8)}}
  .flag{font-size:${x(S.flagSize)};margin-right:${x(12)}}
  .name{font-weight:800;font-size:${x(nameSize)};line-height:1.02;letter-spacing:-.03em}
  .stats{font-weight:700;font-size:${x(S.statsSize)};margin-top:${y(10)};opacity:.98}
  .foot{position:absolute;left:${x(S.textLeft)};right:${x(S.padRight)};bottom:${y(S.footerBottom)};display:flex;justify-content:space-between;align-items:flex-end}
  .ctaCol{width:${x(S.footerTextWidth)}}
  .cta{font-weight:800;font-size:${x(S.ctaSize)};line-height:1.08}
  .handle{font-size:${x(S.handleSize)};margin-top:${y(8)};opacity:.95;font-weight:700}
  .qr{width:${x(S.qrPx)};aspect-ratio:1}
  </style></head><body>
  <div class="card">
  <img class="photo" src="${photoFileUrl}" width="${S.w}" height="${S.h}" />
  <div class="band"></div>
  <div class="textScrim"></div>
  <div class="text">
    <div class="ord">${ordinalLabel}</div>
    <div class="nameRow"><span class="flag">${countryFlag(code)}</span><span class="name">${name}</span></div>
    <div class="stats">${statsLine}</div>
  </div>
  <div class="foot">
    <div class="ctaCol"><div class="cta">${copy.countryMarkCtaShort}</div><div class="handle">${COUNTRIES_BOT_HANDLE}</div></div>
    <img class="qr" src="${qr}" width="${S.qrPx}" height="${S.qrPx}" />
  </div>
  </div></body></html>`;
}