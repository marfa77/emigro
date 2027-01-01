import fs from "fs";
import path from "path";
import { COUNTRY_ACCENTS } from "@/lib/brand/country-accents";
import { COPIES, type Lang } from "@/lib/countries/copy";
import { COUNTRIES, COUNTRY_BY_CODE, countryName, type Country } from "@/lib/countries/list";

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

function scanDedicatedFolder(): Record<string, string> {
  const dir = path.join(PUBLIC, "images/countries");
  const out: Record<string, string> = {};
  if (!fs.existsSync(dir)) return out;
  for (const file of fs.readdirSync(dir)) {
    const match = file.match(/^([A-Za-z]{2})\.(webp|jpe?g|png)$/);
    if (!match) continue;
    const code = match[1].toUpperCase();
    const webPath = `/images/countries/${file}`;
    if (onDisk(webPath)) out[code] = webPath;
  }
  return out;
}

let cached: Record<string, string> | null = null;

/** ISO2 → public web path of a repo-owned hero photo, when one exists. */
export function countryPhotoPath(code: string): string | null {
  const iso = code.toUpperCase();
  if (!COUNTRY_BY_CODE.has(iso)) return null;
  cached ??= { ...buildCorridorPhotoMap(), ...scanDedicatedFolder() };
  return cached[iso] ?? null;
}

export type CountryPhotoAudit = {
  total: number;
  withPhoto: number;
  missing: Country[];
  byIso: Record<string, string | null>;
};

export function auditCountryPhotos(): CountryPhotoAudit {
  const byIso: Record<string, string | null> = {};
  for (const c of COUNTRIES) byIso[c.code] = countryPhotoPath(c.code);
  const missing = COUNTRIES.filter((c) => !byIso[c.code]);
  return { total: COUNTRIES.length, withPhoto: COUNTRIES.length - missing.length, missing, byIso };
}

/** Missing ISO codes, sorted, for gap-fill lists. */
export function missingCountryPhotoCodes(): string[] {
  return auditCountryPhotos().missing.map((c) => c.code).sort();
}

export function countryPhotoAbsPath(webPath: string): string {
  return path.join(PUBLIC, webPath.replace(/^\//, ""));
}

export function countryMarkShareText(code: string, lang: Lang): string {
  const copy = COPIES[lang];
  const lead =
    lang === "ru" ? `Новая страна на карте: ${countryName(code, lang)}.` : `New country on my map: ${countryName(code, lang)}.`;
  return `${lead} ${copy.mapAsk}`;
}