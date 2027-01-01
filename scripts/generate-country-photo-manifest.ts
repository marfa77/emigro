import fs from "fs";
import path from "path";
import { HUB_SEGMENT_TO_ISO2 } from "../lib/countries/country-photos";
import { COUNTRY_ACCENTS } from "../lib/brand/country-accents";
import { popularCountryCodes } from "../lib/countries/country-photo-popular";
import type { CountryPhotoManifest } from "../lib/countries/country-photo-manifest";
import { COMMONS_HERO } from "./country-photo-commons-sources";
import { EUROPE_ICONIC_COMMONS } from "./country-photo-europe-iconic";

const ALL_COMMONS_HERO = { ...COMMONS_HERO, ...EUROPE_ICONIC_COMMONS };

/** Landmark Commons heroes that should win over generic corridor card art. */
const COMMONS_OVERRIDES_CORRIDOR = new Set(["AM", "GE", "GR", "IT", "PT", "NO", "PL", "TR", "GB", "ID"]);
import { PEXELS_HERO, pexelsPhotoUrl } from "./country-photo-pexels-sources";
import { UNSPLASH_HERO } from "./country-photo-unsplash-sources";

const PUBLIC = path.join(process.cwd(), "public");

function onDisk(webPath: string) {
  return fs.existsSync(path.join(PUBLIC, webPath.replace(/^\//, "")));
}

function corridorForIso(iso: string): string | null {
  for (const [segment, code] of Object.entries(HUB_SEGMENT_TO_ISO2)) {
    if (code !== iso) continue;
    const image = COUNTRY_ACCENTS[segment]?.cardImage;
    if (image && onDisk(image)) return image;
  }
  if (iso === "ZA" && onDisk("/images/corridor-south-africa.webp")) return "/images/corridor-south-africa.webp";
  return null;
}

const manifest: CountryPhotoManifest = {
  version: 1,
  variants: { story: { w: 1080, h: 1920 }, wide: { w: 1200, h: 630 }, square: { w: 1080, h: 1080 } },
  entries: {},
};

for (const iso of popularCountryCodes().sort()) {
  const pexels = PEXELS_HERO[iso];
  if (pexels) {
    manifest.entries[iso] = {
      iso,
      subject: pexels.subject,
      sourceUrl: pexels.sourceUrl,
      license: "Pexels License",
      author: pexels.photographer,
      downloadUrl: pexelsPhotoUrl(pexels.photoId),
    };
    continue;
  }
  const unsplash = UNSPLASH_HERO[iso];
  if (unsplash) {
    manifest.entries[iso] = {
      iso,
      subject: unsplash.subject,
      sourceUrl: `https://unsplash.com/photos/${unsplash.unsplashId}`,
      license: "Unsplash License",
      author: unsplash.photographer,
      downloadUrl: unsplash.downloadUrl,
    };
    continue;
  }
  const commons = ALL_COMMONS_HERO[iso];
  const reuse = corridorForIso(iso);
  if (commons && (!reuse || COMMONS_OVERRIDES_CORRIDOR.has(iso))) {
    manifest.entries[iso] = {
      iso,
      subject: commons.subject,
      sourceUrl: commons.sourceUrl,
      license: commons.license,
      author: commons.author,
      commonsFile: commons.commonsFile,
    };
    continue;
  }
  if (reuse) {
    manifest.entries[iso] = {
      iso,
      subject: `Emigro corridor hero (${iso})`,
      sourceUrl: `https://www.emigro.info${reuse}`,
      license: "Emigro corridor asset (in-repo)",
      reuseWebPath: reuse,
    };
    continue;
  }
  if (commons) {
    manifest.entries[iso] = {
      iso,
      subject: commons.subject,
      sourceUrl: commons.sourceUrl,
      license: commons.license,
      author: commons.author,
      commonsFile: commons.commonsFile,
    };
    continue;
  }
  console.warn(`No source for popular ${iso}`);
}

const out = path.join(process.cwd(), "data/country-photos.manifest.json");
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, `${JSON.stringify(manifest, null, 2)}\n`);
console.log(`Wrote ${out} with ${Object.keys(manifest.entries).length} entries`);