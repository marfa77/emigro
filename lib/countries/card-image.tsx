import { ImageResponse } from "next/og";
import { googleFontTtf } from "@/lib/brand/google-font";
import { cardMapSvg, type CardColors } from "@/lib/countries/card-map";
import { COPIES, type Lang } from "@/lib/countries/copy";
import { countryFlag, countryName } from "@/lib/countries/list";
import { qrMatrix } from "@/lib/countries/qr";
import { countContinentsOf, fitNames, isFestive, nameInSentence, type PublicCard } from "@/lib/countries/card";

export type CardFormat = "story" | "wide";

const SIZE = { story: { w: 1080, h: 1920 }, wide: { w: 1200, h: 630 } } as const;
// Schibsted Grotesk has no Cyrillic.
const FONT = { en: "Schibsted Grotesk", ru: "Onest" } as const;
const INK = "#0F2A57";
/** A plan is the map turned inside out: tram yellow sea, cobalt countries. */
const LOOK: Record<"map" | "plan" | "newYear", CardColors & { text: string; accent: string }> = {
  map: { sea: "#1D4E9E", land: "#4774BA", picked: "#F5C542", text: "#FFFFFF", accent: "#FFFFFF" },
  plan: { sea: "#F5C542", land: "#F9DB8B", picked: "#1D4E9E", text: INK, accent: INK },
  // Midnight, and the places on the list are lit.
  newYear: { sea: "#0A1838", land: "#1D3462", picked: "#F8D77A", glow: true, text: "#FFFFFF", accent: "#F5C542" },
};

const png = (svg: string) => import("sharp").then(({ default: sharp }) => sharp(Buffer.from(svg)).png().toBuffer());
const dataUrl = (image: Buffer) => `data:image/png;base64,${image.toString("base64")}`;

function qrSvg(link: string, px: number): string {
  const grid = qrMatrix(link);
  const n = grid.length + 8;
  const cells = grid.flatMap((row, r) => row.flatMap((dark, c) => (dark ? [`M${c + 4} ${r + 4}h1v1h-1z`] : []))).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${px}" height="${px}" viewBox="0 0 ${n} ${n}" shape-rendering="crispEdges"><rect width="${n}" height="${n}" fill="#fff"/><path d="${cells}" fill="${INK}"/></svg>`;
}

type Label = { flag: string; text: string };

/** Labels run in rows like words in a line. What doesn't fit becomes «5 more». */
function fitLabels(codes: string[], lang: Lang, size: number, width: number, rows: number): Label[] {
  const labels = codes.map((code) => ({ flag: countryFlag(code), text: countryName(code, lang) }));
  const fits = (list: Label[]) => {
    let [row, x] = [1, 0];
    for (const label of list) {
      const w = label.text.length * size * 0.62 + size * 2.6;
      if (x && x + w > width) [row, x] = [row + 1, 0];
      x += w;
    }
    return row <= rows;
  };
  for (let n = labels.length; n > 0; n--) {
    const list = n === labels.length ? labels : [...labels.slice(0, n), { flag: "", text: COPIES[lang].more(labels.length - n) }];
    if (fits(list)) return list;
  }
  return labels.slice(0, 1);
}

/** JPEG, because Telegram takes nothing else for a photo in a prepared message. */
export async function renderCard(card: PublicCard, link: string, format: CardFormat, lang: Lang, festive = isFestive()): Promise<Buffer> {
  const { w, h } = SIZE[format];
  const copy = COPIES[lang];
  const story = format === "story";
  const plan = card.kind === "plan";
  const recap = card.kind === "year";
  const letter = plan && festive;
  const look = LOOK[plan ? (festive ? "newYear" : "plan") : "map"];
  const qrSize = story ? 236 : 150;
  const count = card.countries.length;

  // The year is a list: one country per line while they fit, then in rows.
  const column = recap && story && count <= 11;
  const labelSize = !story ? 28 : column ? Math.min(56, Math.floor(830 / count / 1.72)) : 38;
  const labels = !recap ? [] : column ? card.countries.map((code) => ({ flag: countryFlag(code), text: countryName(code, lang) })) : fitLabels(card.countries, lang, labelSize, story ? 940 : 1090, story ? 14 : 4);

  const note = letter && card.name ? copy.letterSign(card.name) : card.kind === "map" && card.yearsLeft ? copy.paceLine(card.yearsLeft) : "";
  const home = card.kind === "map" && card.lived?.length ? copy.lived(fitNames(card.lived, story ? 40 : note ? 16 : 36, lang, nameInSentence)) : "";
  const low = plan || note || home;
  const area = recap
    ? story
      ? { x: 420, y: 560, w: 620, h: 800 }
      : { x: 500, y: 40, w: 650, h: 400 }
    : story
      ? { x: 70, y: note && home ? 800 : low ? 760 : 640, w: 940, h: note && home ? 700 : low ? 740 : 860 }
      : { x: 540, y: 50, w: 610, h: 390 };

  const lead = card.kind === "year" ? copy.yearHead(card.name, card.year) : letter ? copy.letterLead : plan ? copy.planLead(card.name) : copy.mapLead(card.name);
  const big = card.kind === "map" ? String(count) : card.kind === "plan" ? String(card.year) : "";
  const places = recap
    ? copy.yearTail
    : letter
      ? copy.letterPlaces(fitNames(card.countries, story ? 66 : 44, lang, nameInSentence))
      : plan
        ? fitNames(card.countries, story ? 84 : 58, lang)
        : `${copy.countries(count)} ${copy.continents(countContinentsOf(card.countries))}`;
  const question = card.kind === "year" ? [copy.yearCount(count), copy.yearAsk(card.year + 1)] : [letter ? copy.letterAsk : plan ? copy.planAsk : copy.mapAsk];

  const glyphs = `${lead}${places}${note}${home}${question.join("")}${copy.makeYours}${labels.map((l) => l.text).join("")}0123456789`;
  const [map, qr, heavy, bold] = await Promise.all([
    png(cardMapSvg(card.countries, w, h, area, look, card.kind === "map" ? card.lived : [])),
    png(qrSvg(link, qrSize)),
    googleFontTtf(FONT[lang], 800, glyphs),
    googleFontTtf(FONT[lang], 700, glyphs),
  ]);
  const fonts = [
    heavy && { name: "Card", data: heavy, weight: 800 as const, style: "normal" as const },
    bold && { name: "Card", data: bold, weight: 700 as const, style: "normal" as const },
  ].filter((f): f is Exclude<typeof f, null | false> => Boolean(f));

  const image = new ImageResponse(
    (
      <div style={{ width: w, height: h, display: "flex", position: "relative", fontFamily: "Card", color: look.text, fontWeight: 700 }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={dataUrl(map)} alt="" width={w} height={h} style={{ position: "absolute", top: 0, left: 0 }} />
        <div
          style={{
            position: "absolute",
            left: story ? 70 : 56,
            top: story ? 120 : 48,
            width: story ? 940 : recap ? 1096 : 470,
            display: "flex",
            flexDirection: "column",
          }}
        >
          {recap ? (
            <div style={{ display: "flex", flexDirection: story ? "column" : "row", alignItems: story ? "flex-start" : "baseline", fontWeight: 800, letterSpacing: "-0.03em", lineHeight: 1 }}>
              <div style={{ display: "flex", fontSize: story ? (lead.length > 10 ? 104 : 168) : 68 }}>{lead}</div>
              <div style={{ display: "flex", fontSize: story ? 104 : 68, marginLeft: story ? 0 : 18, marginTop: story ? 10 : 0 }}>{places}</div>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column" }}>
              <div style={{ display: "flex", fontSize: story ? 64 : 36, lineHeight: 1.1 }}>{lead}</div>
              <div
                style={{
                  display: "flex",
                  fontWeight: 800,
                  color: look.accent,
                  fontSize: story ? 340 : plan ? 184 : 200,
                  lineHeight: 0.92,
                  letterSpacing: "-0.04em",
                  marginLeft: story ? -12 : -7,
                }}
              >
                {big}
              </div>
              <div style={{ display: "flex", fontSize: story ? 64 : 36, lineHeight: 1.15, marginTop: story ? 14 : 16 }}>{places}</div>
            </div>
          )}
          {recap && (
            <div
              style={{
                display: "flex",
                flexDirection: column ? "column" : "row",
                flexWrap: column ? "nowrap" : "wrap",
                alignItems: "flex-start",
                gap: labelSize * 0.27,
                marginTop: story ? 54 : 26,
              }}
            >
              {labels.map((l) => (
                <div key={l.text} style={{ display: "flex", alignItems: "center", background: "#fff", color: INK, fontSize: labelSize, lineHeight: 1.45, padding: `0 ${labelSize * 0.45}px` }}>
                  {l.flag && <span style={{ marginRight: labelSize * 0.35 }}>{l.flag}</span>}
                  <span>{l.text}</span>
                </div>
              ))}
            </div>
          )}
          {home && <div style={{ display: "flex", fontSize: story ? 44 : 28, lineHeight: 1.15, marginTop: story ? 16 : 10 }}>{home}</div>}
          {note && <div style={{ display: "flex", color: look.picked, fontSize: story ? 44 : 32, lineHeight: 1.15, marginTop: story ? 16 : 10 }}>{note}</div>}
        </div>
        <div
          style={{
            position: "absolute",
            left: story ? 70 : 56,
            right: story ? 70 : 48,
            bottom: story ? 120 : 44,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-end",
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", width: story ? 690 : 800 }}>
            <div style={{ display: "flex", fontWeight: 800, fontSize: story ? (recap ? 60 : 72) : 44, lineHeight: 1.04, letterSpacing: "-0.02em", flexDirection: "column" }}>
              {question.map((line) => (
                <div key={line} style={{ display: "flex" }}>
                  {line}
                </div>
              ))}
            </div>
            <div style={{ display: "flex", fontSize: story ? 38 : 28, marginTop: story ? 18 : 10 }}>{copy.makeYours}</div>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={dataUrl(qr)} alt="" width={qrSize} height={qrSize} />
        </div>
      </div>
    ),
    { width: w, height: h, ...(fonts.length ? { fonts } : {}) }
  );
  const { default: sharp } = await import("sharp");
  return sharp(Buffer.from(await image.arrayBuffer())).jpeg({ quality: 90, chromaSubsampling: "4:4:4" }).toBuffer();
}
