/**
 * Recompress public/images/countries/*.story.webp for mini-app heroes (≤120 KB, 540px wide).
 * Run: npx tsx scripts/compress-country-story-webp.ts
 */
import fs from "fs";
import path from "path";

const DIR = path.join(process.cwd(), "public/images/countries");
const MAX_W = 540;
const MAX_BYTES = 120 * 1024;

async function compress(file: string) {
  const { default: sharp } = await import("sharp");
  const before = fs.statSync(file).size;
  let quality = 70;
  let buf: Buffer;
  for (;;) {
    buf = await sharp(file)
      .resize(MAX_W, Math.round((MAX_W * 1920) / 1080), { fit: "cover", position: "attention" })
      .webp({ quality, effort: 4 })
      .toBuffer();
    if (buf.length <= MAX_BYTES || quality <= 52) break;
    quality -= 4;
  }
  fs.writeFileSync(file, buf);
  console.log(path.basename(file), `${before} → ${buf.length} q=${quality}`);
  if (buf.length > MAX_BYTES) {
    throw new Error(`${file} still ${buf.length} bytes > ${MAX_BYTES}`);
  }
}

async function main() {
  const files = fs
    .readdirSync(DIR)
    .filter((f) => f.endsWith(".story.webp"))
    .map((f) => path.join(DIR, f));
  for (const file of files) await compress(file);
  console.log("compress-country-story-webp: ok", files.length);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});