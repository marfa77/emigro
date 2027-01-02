import fs from "fs";
import path from "path";
import type { Lang } from "@/lib/countries/copy";

const FONT_FILES: Record<Lang, { w700: string; w800: string }> = {
  en: { w700: "Schibsted-Grotesk-700.ttf", w800: "Schibsted-Grotesk-800.ttf" },
  ru: { w700: "Onest-700.ttf", w800: "Onest-800.ttf" },
};

const cache = new Map<string, ArrayBuffer>();

function readFont(file: string): ArrayBuffer | null {
  const hit = cache.get(file);
  if (hit) return hit;
  try {
    const buf = fs.readFileSync(path.join(process.cwd(), "assets/countries-mark-fonts", file));
    const copy = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);
    cache.set(file, copy);
    return copy;
  } catch {
    return null;
  }
}

/** Bundled subset TTF (OFL) — cached in module memory after first read. */
export function countryMarkFontData(lang: Lang, weight: 700 | 800): ArrayBuffer | null {
  const file = weight === 800 ? FONT_FILES[lang].w800 : FONT_FILES[lang].w700;
  return readFont(file);
}