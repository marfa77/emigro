// Replaces AI-generated cover images with the Unsplash photos listed in unsplash-picks.json.
// Photos are under the Unsplash License (free commercial use, no attribution required).
// Each target keeps its current pixel size; og/corridor-*.jpg copies are 1200x630.
//   node scripts/brand/apply-unsplash-picks.mjs <dir-with-downloaded-jpgs>
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const src = process.argv[2];
if (!src) throw new Error("pass the folder with downloaded photos");
const picks = JSON.parse(fs.readFileSync("scripts/brand/unsplash-picks.json", "utf8"));

for (const key of Object.keys(picks)) {
  const input = path.join(src, `${key.replace("/", "__")}.jpg`);
  const target = `public/images/${key}.webp`;
  const { width = 1200, height = 800 } = fs.existsSync(target) ? await sharp(target).metadata() : {};
  await sharp(input).resize(width, height, { fit: "cover", position: "attention" }).webp({ quality: 82 }).toFile(`${target}.tmp`);
  fs.renameSync(`${target}.tmp`, target);
  const og = `public/images/og/${key}.jpg`;
  if (key.startsWith("corridor-") && fs.existsSync(og)) {
    await sharp(input).resize(1200, 630, { fit: "cover", position: "attention" }).jpeg({ quality: 82, mozjpeg: true }).toFile(`${og}.tmp`);
    fs.renameSync(`${og}.tmp`, og);
  }
  console.log("replaced", key, `${width}x${height}`);
}
