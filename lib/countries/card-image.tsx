import { ImageResponse } from "next/og";
import { googleFontTtf } from "@/lib/brand/google-font";
import { cardMapSvg, type CardColors } from "@/lib/countries/card-map";
import { COPY } from "@/lib/countries/copy";
import { COUNTRY_BY_CODE } from "@/lib/countries/list";
import { qrMatrix } from "@/lib/countries/qr";
import { fitNames, isFestive, nameInSentence, paceLine, type PublicCard } from "@/lib/countries/card";

export type CardFormat = "story" | "wide";

const SIZE = { story: { w: 1080, h: 1920 }, wide: { w: 1200, h: 630 } } as const;
const ADDRESS = "Make yours at emigro.online/map";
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

/** JPEG, because Telegram takes nothing else for a photo in a prepared message. */
export async function renderCard(card: PublicCard, link: string, format: CardFormat, festive = isFestive()): Promise<Buffer> {
  const { w, h } = SIZE[format];
  const story = format === "story";
  const plan = card.kind === "plan";
  const letter = plan && festive;
  const look = LOOK[plan ? (festive ? "newYear" : "plan") : "map"];
  const qrSize = story ? 236 : 150;
  const note = letter && card.name ? `Love, ${card.name}` : card.kind === "map" && card.yearsLeft ? paceLine(card.yearsLeft) : "";
  const area = story ? { x: 70, y: plan || note ? 760 : 640, w: 940, h: plan || note ? 740 : 860 } : { x: 540, y: 50, w: 610, h: 390 };

  const count = card.countries.length;
  const continents = new Set(card.countries.map((code) => COUNTRY_BY_CODE.get(code)?.region)).size;
  const lead = letter ? "Dear Santa, in" : plan ? `${card.name ? `${card.name}’s` : "My"} plan for` : card.name ? `${card.name} has been to` : "I’ve been to";
  const big = String(plan ? card.year : count);
  const places = letter ? `please send me to ${fitNames(card.countries, story ? 66 : 44, nameInSentence)}.` : plan ? fitNames(card.countries, story ? 84 : 58) : `${COPY.countries(count)} ${COPY.continents(continents)}`;
  const question = letter ? "What’s on your list?" : plan ? "Where are you going?" : "How many have you been to?";

  const glyphs = `${lead}${places}${note}${question}${ADDRESS}0123456789`;
  const [map, qr, heavy, bold] = await Promise.all([
    png(cardMapSvg(card.countries, w, h, area, look)),
    png(qrSvg(link, qrSize)),
    googleFontTtf("Schibsted Grotesk", 800, glyphs),
    googleFontTtf("Schibsted Grotesk", 700, glyphs),
  ]);
  const fonts = [
    heavy && { name: "Schibsted", data: heavy, weight: 800 as const, style: "normal" as const },
    bold && { name: "Schibsted", data: bold, weight: 700 as const, style: "normal" as const },
  ].filter((f): f is Exclude<typeof f, null | false> => Boolean(f));

  const image = new ImageResponse(
    (
      <div style={{ width: w, height: h, display: "flex", position: "relative", fontFamily: "Schibsted", color: look.text, fontWeight: 700 }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={dataUrl(map)} alt="" width={w} height={h} style={{ position: "absolute", top: 0, left: 0 }} />
        <div
          style={{
            position: "absolute",
            left: story ? 70 : 56,
            top: story ? 120 : 48,
            width: story ? 940 : 470,
            display: "flex",
            flexDirection: "column",
          }}
        >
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
            <div style={{ display: "flex", fontWeight: 800, fontSize: story ? 72 : 44, lineHeight: 1.04, letterSpacing: "-0.02em" }}>{question}</div>
            <div style={{ display: "flex", fontSize: story ? 38 : 28, marginTop: story ? 18 : 10 }}>{ADDRESS}</div>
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
