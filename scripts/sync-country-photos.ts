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

async function commonsDownloadUrl(fileName: string): Promise<string> {
  const title = `File:${fileName.replace(/ /g, "_")}`;
  const url = new URL("https://commons.wikimedia.org/w/api.php");
  url.searchParams.set("action", "query");
  url.searchParams.set("titles", title);
  url.searchParams.set("prop", "imageinfo");
  url.searchParams.set("iiprop", "url");
  url.searchParams.set("format", "json");
  const res = await fetch(url, { headers: { "user-agent": "EmigroCountryPhotos/1.0 (https://emigro.info; contact@emigro.info)" } });
  if (!res.ok) throw new Error(`Commons API ${res.status}`);
  const json = (await res.json()) as {
    query?: { pages?: Record<string, { title?: string; imageinfo?: { url: string }[] }> };
  };
  const pages = json.query?.pages ?? {};
  const page = Object.values(pages)[0];
  const remote = page?.imageinfo?.[0]?.url;
  if (!remote) throw new Error(`No imageinfo for ${title} (${page?.title ?? "missing"})`);
  return remote;
}

async function loadSource(entry: ReturnType<typeof loadCountryPhotoManifest>["entries"][string]): Promise<Buffer> {
  if (entry.downloadUrl) {
    const img = await fetch(entry.downloadUrl, { headers: { "user-agent": "EmigroCountryPhotos/1.0" } });
    if (!img.ok) throw new Error(`Download ${img.status} ${entry.downloadUrl}`);
    return Buffer.from(await img.arrayBuffer());
  }
  if (entry.reuseWebPath) {
    const abs = path.join(PUBLIC, entry.reuseWebPath.replace(/^\//, ""));
    if (!fs.existsSync(abs)) throw new Error(`Missing reuse file ${entry.reuseWebPath}`);
    return fs.readFileSync(abs);
  }
  if (!entry.commonsFile) throw new Error(`No commonsFile or reuseWebPath for ${entry.iso}`);
  const remote = await commonsDownloadUrl(entry.commonsFile);
  const img = await fetch(remote, { headers: { "user-agent": "EmigroCountryPhotos/1.0" } });
  if (!img.ok) throw new Error(`Download ${img.status} ${entry.commonsFile}`);
  return Buffer.from(await img.arrayBuffer());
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
  const failures: string[] = [];
  for (const iso of want) {
    const entry = manifest.entries[iso];
    if (!entry) {
      failures.push(`${iso}: no manifest entry`);
      continue;
    }
    try {
      const storyPath = path.join(OUT_DIR, `${iso}.story.webp`);
      if (fs.existsSync(storyPath)) {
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
    await new Promise((r) => setTimeout(r, 2500));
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