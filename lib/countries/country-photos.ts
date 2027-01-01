import fs from "fs";
import path from "path";
import { COUNTRY_ACCENTS } from "@/lib/brand/country-accents";
import { manifestEntry } from "@/lib/countries/country-photo-manifest";
import { isPopularCountry, popularCountries } from "@/lib/countries/country-photo-popular";
import { COUNTRIES, COUNTRY_BY_CODE, type Country } from "@/lib/countries/list";

/** Emigro hub `url_segment` → ISO 3166-1 alpha-2 (tracker list uses the same codes). */
export const HUB_SEGMENT_TO_ISO2: Record<string, string> = {
  portugal: "PT",
  spain: "ES",
  france: "FR",
  italy: "IT",
  germany: "DE",
  netherlands: "NL",
  poland: "PL",
  czechia: "CZ",
  austria: "AT",
  greece: "GR",
  cyprus: "CY",
  hungary: "HU",
  malta: "MT",
  bulgaria: "BG",
  croatia: "HR",
  slovenia: "SI",
  estonia: "EE",
  switzerland: "CH",
  uk: "GB",
  sweden: "SE",
  norway: "NO",
  finland: "FI",
  denmark: "DK",
  serbia: "RS",
  armenia: "AM",
  georgia: "GE",
  turkey: "TR",
  montenegro: "ME",
  kazakhstan: "KZ",
  uae: "AE",
  thailand: "TH",
  indonesia: "ID",
  "south-africa": "ZA",
};

export type CountryPhotoVariant = "story" | "wide" | "square";

const PUBLIC = path.join(process.cwd(), "public");

function onDisk(webPath: string): boolean {
  return fs.existsSync(path.join(PUBLIC, webPath.replace(/^\//, "")));
}

function buildCorridorPhotoMap(): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [segment, iso] of Object.entries(HUB_SEGMENT_TO_ISO2)) {
    const image = COUNTRY_ACCENTS[segment]?.cardImage;
    if (!image || !onDisk(image) || out[iso]) continue;
    out[iso] = image;
  }
  const za = "/images/corridor-south-africa.webp";
  if (onDisk(za) && !out.ZA) out.ZA = za;
  return out;
}

function dedicatedPath(iso: string, variant: CountryPhotoVariant): string {
  return `/images/countries/${iso}.${variant}.webp`;
}

let cached: Record<string, Partial<Record<CountryPhotoVariant, string>>> | null = null;

function resolvePaths(): Record<string, Partial<Record<CountryPhotoVariant, string>>> {
  if (cached) return cached;
  const out: Record<string, Partial<Record<CountryPhotoVariant, string>>> = {};
  const corridor = buildCorridorPhotoMap();
  for (const c of COUNTRIES) {
    const iso = c.code;
    const slots: Partial<Record<CountryPhotoVariant, string>> = {};
    for (const v of ["story", "wide", "square"] as const) {
      const p = dedicatedPath(iso, v);
      if (onDisk(p)) slots[v] = p;
    }
    const legacyFlat = `/images/countries/${iso}.webp`;
    if (!slots.story && onDisk(legacyFlat)) slots.story = legacyFlat;
    if (!slots.story && corridor[iso]) {
      const legacy = corridor[iso];
      slots.story = legacy;
      slots.wide = legacy;
    }
    if (Object.keys(slots).length) out[iso] = slots;
  }
  cached = out;
  return out;
}

/** ISO2 → public web path for a hero photo variant, when one exists. */
export function countryPhotoPath(code: string, variant: CountryPhotoVariant = "story"): string | null {
  const iso = code.toUpperCase();
  if (!COUNTRY_BY_CODE.has(iso)) return null;
  // Popular heroes are always on CDN after deploy; do not fall back to map if manifest/trace misses.
  if (isPopularCountry(iso)) return dedicatedPath(iso, variant);
  // Manifest-backed assets ship to public/ on deploy; lambdas may not have them on disk (tracing exclude).
  if (manifestEntry(iso)) {
    const dedicated = dedicatedPath(iso, variant);
    if (onDisk(dedicated)) return dedicated;
  }
  const slots = resolvePaths()[iso];
  if (!slots) {
    if (manifestEntry(iso)) return dedicatedPath(iso, variant);
    return null;
  }
  return slots[variant] ?? slots.story ?? null;
}

export function countryPhotoAbsPath(webPath: string): string {
  return path.join(PUBLIC, webPath.replace(/^\//, ""));
}

/** Popular countries must have a real story asset; rare countries may use map+flag only. */
export function countryMarkCardUsesPhotoFallback(code: string, variant: CountryPhotoVariant = "story"): boolean {
  return !countryPhotoPath(code, variant) && !isPopularCountry(code);
}

export type CountryPhotoAudit = {
  total: number;
  withPhoto: number;
  missing: Country[];
  byIso: Record<string, string | null>;
  popularTotal: number;
  popularWithPhoto: number;
  popularMissing: Country[];
};

export function auditCountryPhotos(): CountryPhotoAudit {
  const byIso: Record<string, string | null> = {};
  for (const c of COUNTRIES) byIso[c.code] = countryPhotoPath(c.code, "story");
  const missing = COUNTRIES.filter((c) => !byIso[c.code]);
  const popular = popularCountries();
  const popularMissing = popular.filter((c) => !countryPhotoPath(c.code, "story"));
  return {
    total: COUNTRIES.length,
    withPhoto: COUNTRIES.length - missing.length,
    missing,
    byIso,
    popularTotal: popular.length,
    popularWithPhoto: popular.length - popularMissing.length,
    popularMissing,
  };
}

export function missingCountryPhotoCodes(): string[] {
  return auditCountryPhotos().missing.map((c) => c.code).sort();
}