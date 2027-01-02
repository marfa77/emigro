/**
 * Unlock sheet screenshots for PR review (360×740, 390×844, 1280×800; en + ru).
 * CARD_ARTIFACT_DIR=/opt/cursor/artifacts COUNTRIES_BASE=http://localhost:3000 npx tsx scripts/screenshot-country-mark-sheet.ts
 */
import fs from "node:fs";
import path from "node:path";
import { chromium, type Page } from "playwright";

const outDir = process.env.CARD_ARTIFACT_DIR ?? "/opt/cursor/artifacts";
const base = (process.env.COUNTRIES_BASE ?? "http://localhost:3000").replace(/\/$/, "");

async function openMarkSheet(page: Page, lang: "en" | "ru") {
  await page.goto(`${base}/${lang}/countries`, { waitUntil: "networkidle" });
  const search = page.getByRole("searchbox");
  await search.fill(lang === "ru" ? "Порту" : "Portugal");
  await page.getByRole("button", { name: /Portugal|Португал/i }).click();
  const been = lang === "ru" ? "Был(а)" : "Been";
  await page.getByRole("button", { name: been }).click();
  await page.getByRole("dialog").waitFor({ state: "visible" });
  await page.waitForTimeout(300);
}

async function shot(page: Page, name: string) {
  await page.screenshot({ path: path.join(outDir, name), fullPage: false });
}

async function main() {
  fs.mkdirSync(outDir, { recursive: true });
  const browser = await chromium.launch();
  const cases = [
    { lang: "en" as const, vw: 360, vh: 740, file: "country-mark-sheet-en-360x740.png" },
    { lang: "ru" as const, vw: 360, vh: 740, file: "country-mark-sheet-ru-360x740.png" },
    { lang: "en" as const, vw: 390, vh: 844, file: "country-mark-sheet-en-390x844.png" },
    { lang: "ru" as const, vw: 390, vh: 844, file: "country-mark-sheet-ru-390x844.png" },
    { lang: "en" as const, vw: 1280, vh: 800, file: "country-mark-sheet-en-1280x800.png" },
    { lang: "ru" as const, vw: 1280, vh: 800, file: "country-mark-sheet-ru-1280x800.png" },
  ];
  for (const c of cases) {
    const page = await browser.newPage({ viewport: { width: c.vw, height: c.vh } });
    await openMarkSheet(page, c.lang);
    await shot(page, c.file);
    console.log(path.join(outDir, c.file));
    await page.close();
  }
  await browser.close();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});