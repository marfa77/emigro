#!/usr/bin/env npx tsx
/**
 * Lossy resize story JPEGs for web (max width 1600, mozjpeg). Overwrites in place.
 */
import fs from "fs";
import path from "path";
import sharp from "sharp";

const DIR = path.join(process.cwd(), "public/images/stories/viktoria-khlystun-camino-porto");
const MAX_WIDTH = 1600;
const QUALITY = 82;

async function main() {
  const files = fs.readdirSync(DIR).filter((f) => f.endsWith(".jpg")).sort();
  let before = 0;
  let after = 0;
  for (const file of files) {
    const filePath = path.join(DIR, file);
    const input = fs.readFileSync(filePath);
    before += input.length;
    const out = await sharp(input)
      .rotate()
      .resize({ width: MAX_WIDTH, withoutEnlargement: true })
      .jpeg({ quality: QUALITY, mozjpeg: true })
      .toBuffer();
    fs.writeFileSync(filePath, out);
    after += out.length;
  }
  console.log(
    JSON.stringify({
      files: files.length,
      beforeMb: (before / 1e6).toFixed(1),
      afterMb: (after / 1e6).toFixed(1),
    })
  );
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});