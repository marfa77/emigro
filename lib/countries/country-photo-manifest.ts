import fs from "fs";
import path from "path";

export type CountryPhotoLicense =
  | "CC0-1.0"
  | "CC-BY-2.0"
  | "CC-BY-2.5"
  | "CC-BY-3.0"
  | "CC-BY-4.0"
  | "CC-BY-SA-2.0"
  | "CC-BY-SA-3.0"
  | "CC-BY-SA-4.0"
  | "Unsplash License"
  | "Pexels License"
  | "Emigro corridor asset (in-repo)";

export type CountryPhotoManifestEntry = {
  iso: string;
  subject: string;
  sourceUrl: string;
  license: CountryPhotoLicense | string;
  author?: string;
  /** When set, sync reads this public path instead of downloading. */
  reuseWebPath?: string;
  /** Wikimedia Commons file name (spaces as underscores), without the `File:` prefix. */
  commonsFile?: string;
  /** Direct download URL (Unsplash / Pexels / upload.wikimedia.org) when Commons API is skipped. */
  downloadUrl?: string;
};

export type CountryPhotoManifest = {
  version: number;
  variants: { story: { w: number; h: number }; wide: { w: number; h: number }; square: { w: number; h: number } };
  entries: Record<string, CountryPhotoManifestEntry>;
};

const MANIFEST_PATH = path.join(process.cwd(), "data/country-photos.manifest.json");

export function loadCountryPhotoManifest(): CountryPhotoManifest {
  const raw = fs.readFileSync(MANIFEST_PATH, "utf8");
  return JSON.parse(raw) as CountryPhotoManifest;
}

export function saveCountryPhotoManifest(manifest: CountryPhotoManifest): void {
  fs.writeFileSync(MANIFEST_PATH, `${JSON.stringify(manifest, null, 2)}\n`);
}

export function manifestEntry(iso: string): CountryPhotoManifestEntry | undefined {
  try {
    return loadCountryPhotoManifest().entries[iso.toUpperCase()];
  } catch {
    return undefined;
  }
}