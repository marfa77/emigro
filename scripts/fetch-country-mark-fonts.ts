import fs from "fs";
import path from "path";
import { COPIES } from "../lib/countries/copy";
import { COUNTRY_BY_CODE, countryFlag, countryName } from "../lib/countries/list";
import { COUNTRIES_BOT_HANDLE } from "../lib/countries/map-landing";

const OUT = path.join(process.cwd(), "assets/countries-mark-fonts");

async function dl(family: string, weight: number, text: string) {
  const url = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(family)}:wght@${weight}&text=${encodeURIComponent(text)}`;
  const css = await (
    await fetch(url, {
      headers: { "user-agent": "Mozilla/5.0 (Windows NT 6.1) AppleWebKit/534.30 (KHTML, like Gecko) Safari/534.30" },
    })
  ).text();
  const src = css.match(/src:\s*url\(([^)]+)\)\s*format\('(?:truetype|opentype|woff)'\)/)?.[1];
  if (!src) throw new Error(`no font src for ${family} ${weight}: ${css.slice(0, 200)}`);
  const buf = Buffer.from(await (await fetch(src)).arrayBuffer());
  const slug = family.replace(/\s+/g, "-");
  const file = path.join(OUT, `${slug}-${weight}.ttf`);
  fs.writeFileSync(file, buf);
  console.log(file, buf.length);
}

function glyphText(): string {
  const chars = new Set<string>();
  for (const lang of ["en", "ru"] as const) {
    const c = COPIES[lang];
    chars.add(c.countryUnlockedTitle + c.countryMarkCta + COUNTRIES_BOT_HANDLE);
    for (let i = 1; i <= 197; i++) {
      chars.add(c.countryOrdinal(i));
      chars.add(c.countryMarkTotals(i, Math.min(5, Math.max(1, (i % 5) + 1))));
    }
    for (const code of COUNTRY_BY_CODE.keys()) {
      chars.add(countryName(code, lang));
      chars.add(countryFlag(code));
    }
  }
  chars.add("·#0123456789—–()");
  return [...chars].join("");
}

function chunks(s: string, max = 180): string[] {
  const out: string[] = [];
  for (let i = 0; i < s.length; i += max) out.push(s.slice(i, i + max));
  return out;
}

async function dlMerged(family: string, weight: number, text: string) {
  const parts: Buffer[] = [];
  for (const part of chunks(text)) {
    const url = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(family)}:wght@${weight}&text=${encodeURIComponent(part)}`;
    const css = await (
      await fetch(url, {
        headers: { "user-agent": "Mozilla/5.0 (Windows NT 6.1) AppleWebKit/534.30 (KHTML, like Gecko) Safari/534.30" },
      })
    ).text();
    const src = css.match(/src:\s*url\(([^)]+)\)\s*format\('(?:truetype|opentype|woff)'\)/)?.[1];
    if (!src) throw new Error(`no font src for ${family} ${weight}: ${css.slice(0, 200)}`);
    parts.push(Buffer.from(await (await fetch(src)).arrayBuffer()));
  }
  const slug = family.replace(/\s+/g, "-");
  const file = path.join(OUT, `${slug}-${weight}.ttf`);
  fs.writeFileSync(file, Buffer.concat(parts));
  console.log(file, fs.statSync(file).size, "parts", parts.length);
}

async function main() {
  fs.mkdirSync(OUT, { recursive: true });
  const text = glyphText();
  console.log("unique chars", new Set(text.split("")).size);
  await dlMerged("Schibsted Grotesk", 700, text);
  await dlMerged("Schibsted Grotesk", 800, text);
  await dlMerged("Onest", 700, text);
  await dlMerged("Onest", 800, text);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});