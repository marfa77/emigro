/**
 * Download / reuse sources from data/country-photos.manifest.json and write
 * public/images/countries/{ISO}.{story|wide|square}.webp
 */
import fs from "fs";
import path from "path";
import sharp from "sharp";
import { loadCountryPhotoManifest } from "../lib/countries/country-photo-manifest";
import { popularCountryCodes } from "../lib/countries/country-photo-popular";

const PUBLIC = path.join(process.cwd(), "public");
const OUT_DIR = path.join(PUBLIC, "images/countries");
const UA = "EmigroCountryPhotos/1.0 (https://www.emigro.online; contact@emigro.info)";

function sleep(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}

/** Avoid Commons API rate limits; redirects to upload.wikimedia.org. */
function commonsSpecialFilePath(fileName: string, width = 2400) {
  const wikiName = fileName.replace(/ /g, "_");
  return `https://commons.wikimedia.org/wiki/Special:FilePath/${wikiName}?width=${width}`;
}

async function fetchBytes(url: string, label: string): Promise<Buffer> {
  let wait = 4000;
  for (let attempt = 0; attempt < 8; attempt++) {
    const res = await fetch(url, {
      headers: { "user-agent": UA },
      redirect: "follow",
    });
    if (res.status === 429) {
      await sleep(wait);
      wait = Math.min(wait * 1.5, 90000);
      continue;
    }
    if (!res.ok) throw new Error(`Download ${res.status} ${label}`);
    const buf = Buffer.from(await res.arrayBuffer());
    const type = res.headers.get("content-type") ?? "";
    const looksHtml = buf.length < 64_000 && (type.includes("text/html") || buf.subarray(0, 32).toString("utf8").includes("<!DOCTYPE"));
    if (looksHtml) throw new Error(`Not an image ${label}`);
    return buf;
  }
  throw new Error(`Download 429 ${label} (retries exhausted)`);
}

async function loadSource(entry: ReturnType<typeof loadCountryPhotoManifest>["entries"][string]): Promise<Buffer> {
  if (entry.downloadUrl) {
    return fetchBytes(entry.downloadUrl, entry.downloadUrl);
  }
  if (entry.reuseWebPath) {
    const abs = path.join(PUBLIC, entry.reuseWebPath.replace(/^\//, ""));
    if (!fs.existsSync(abs)) throw new Error(`Missing reuse file ${entry.reuseWebPath}`);
    return fs.readFileSync(abs);
  }
  if (!entry.commonsFile) throw new Error(`No commonsFile or reuseWebPath for ${entry.iso}`);
  return fetchBytes(commonsSpecialFilePath(entry.commonsFile), entry.commonsFile);
}

async function writeVariants(iso: string, input: Buffer, variants: ReturnType<typeof loadCountryPhotoManifest>["variants"]) {
  const base = path.join(OUT_DIR, iso);
  await sharp(input)
    .resize(variants.story.w, variants.story.h, { fit: "cover", position: "attention" })
    .webp({ quality: 82, effort: 4 })
    .toFile(`${base}.story.webp`);
  await sharp(input)
    .resize(variants.wide.w, variants.wide.h, { fit: "cover", position: "attention" })
    .webp({ quality: 82, effort: 4 })
    .toFile(`${base}.wide.webp`);
  await sharp(input)
    .resize(variants.square.w, variants.square.h, { fit: "cover", position: "attention" })
    .webp({ quality: 82, effort: 4 })
    .toFile(`${base}.square.webp`);
}

async function main() {
  const manifest = loadCountryPhotoManifest();
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const want = popularCountryCodes();
  const only = process.env.COUNTRY_PHOTOS_ONLY?.split(/[,\s]+/).filter(Boolean);
  const queue = only?.length ? want.filter((iso) => only.includes(iso)) : want;
  const failures: string[] = [];
  for (const iso of queue) {
    const entry = manifest.entries[iso];
    if (!entry) {
      failures.push(`${iso}: no manifest entry`);
      continue;
    }
    try {
      const storyPath = path.join(OUT_DIR, `${iso}.story.webp`);
      if (fs.existsSync(storyPath) && process.env.COUNTRY_PHOTOS_FORCE !== "1") {
        console.log(`${iso}: skip (exists)`);
        continue;
      }
      const buf = await loadSource(entry);
      await writeVariants(iso, buf, manifest.variants);
      console.log(`${iso}: ok`);
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      failures.push(`${iso}: ${msg}`);
      console.error(`${iso}: FAIL`, msg);
    }
    await sleep(Number(process.env.COUNTRY_PHOTOS_DELAY_MS ?? 5500));
  }
  if (failures.length) {
    console.error("\nFailures:", failures.length);
    for (const f of failures) console.error(" ", f);
    process.exit(1);
  }
  console.log("country photos sync: ok");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});