/**
 * Share card for /ru/camino (1200×630 JPEG). Uses the coastal route map + readable Camino copy.
 *
 *   npx tsx scripts/generate-camino-community-og.tsx
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import React from "react";
import { ImageResponse } from "next/og";
import sharp from "sharp";
import { CaminoCommunityOgTemplate } from "../lib/brand/camino-community-og-template";

const MAP_REL = "images/community-notes/inline/camino-portugues/coastal-map.webp";
const BG_REL = "images/og/.camino-porto-spring-2027-bg.jpg";
const OUT_REL = "images/og/camino-porto-spring-2027.jpg";

async function loadMapBackgroundDataUrl(): Promise<string> {
  const mapPath = path.join(process.cwd(), "public", MAP_REL);
  const bgPath = path.join(process.cwd(), "public", BG_REL);
  await sharp(mapPath)
    .resize(1200, 630, { fit: "cover", position: "center" })
    .jpeg({ quality: 88, mozjpeg: true })
    .toFile(bgPath);
  const buffer = readFileSync(bgPath);
  return `data:image/jpeg;base64,${buffer.toString("base64")}`;
}

async function main() {
  const backgroundDataUrl = await loadMapBackgroundDataUrl();
  const res = new ImageResponse(
    React.createElement(CaminoCommunityOgTemplate, { backgroundDataUrl }),
    { width: 1200, height: 630 },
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