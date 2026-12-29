/**
 * Share card for /ru/camino (1200×630 JPEG). Day-one photo (Felgueiras lighthouse, Porto) + title.
 *
 *   npx tsx scripts/generate-camino-community-og.tsx
 */
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import React from "react";
import { ImageResponse } from "next/og";
import sharp from "sharp";
import {
  CAMINO_OG_FONT,
  CAMINO_OG_GLYPHS,
  CaminoCommunityOgTemplate,
} from "../lib/brand/camino-community-og-template";
import { googleFontTtf } from "../lib/brand/google-font";

const PHOTO_REL = "images/stories/viktoria-khlystun-camino-porto/blog-5.jpg";
const OUT_REL = "images/og/camino-porto-spring-2027.jpg";

async function loadBackgroundDataUrl(): Promise<string> {
  const buffer = await sharp(path.join(process.cwd(), "public", PHOTO_REL))
    .resize(1200, 630, { fit: "cover", position: "left" })
    .jpeg({ quality: 90, mozjpeg: true })
    .toBuffer();
  return `data:image/jpeg;base64,${buffer.toString("base64")}`;
}

async function main() {
  const backgroundDataUrl = await loadBackgroundDataUrl();
  const [body, bodyBold, bodyExtraBold] = await Promise.all([
    googleFontTtf(CAMINO_OG_FONT, 400, CAMINO_OG_GLYPHS),
    googleFontTtf(CAMINO_OG_FONT, 700, CAMINO_OG_GLYPHS),
    googleFontTtf(CAMINO_OG_FONT, 800, CAMINO_OG_GLYPHS),
  ]);
  if (!bodyBold) {
    throw new Error(`Failed to load ${CAMINO_OG_FONT} for Camino OG (Cyrillic badge requires embedded font)`);
  }
  const fonts = [
    body && { name: CAMINO_OG_FONT, data: body, weight: 400 as const, style: "normal" as const },
    { name: CAMINO_OG_FONT, data: bodyBold, weight: 700 as const, style: "normal" as const },
    bodyExtraBold && { name: CAMINO_OG_FONT, data: bodyExtraBold, weight: 800 as const, style: "normal" as const },
  ].filter(Boolean) as Array<{ name: string; data: ArrayBuffer; weight: 400 | 700 | 800; style: "normal" }>;

  const res = new ImageResponse(
    React.createElement(CaminoCommunityOgTemplate, { backgroundDataUrl }),
    { width: 1200, height: 630, fonts },
  );
  const pngBuf = Buffer.from(await res.arrayBuffer());
  const jpgBuf = await sharp(pngBuf).jpeg({ quality: 90, mozjpeg: true }).toBuffer();

  const outDir = path.join(process.cwd(), "public/images/og");
  mkdirSync(outDir, { recursive: true });
  const outPath = path.join(process.cwd(), "public", OUT_REL);
  writeFileSync(outPath, jpgBuf);
  console.log(`Wrote public/${OUT_REL} (${jpgBuf.length} bytes)`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});