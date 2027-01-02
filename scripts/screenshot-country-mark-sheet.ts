/**
 * Unlock sheet screenshots (square preview only).
 * CARD_ARTIFACT_DIR=/opt/cursor/artifacts COUNTRIES_BASE=http://localhost:3000 npx tsx scripts/screenshot-country-mark-sheet.ts
 */
import fs from "node:fs";
import path from "node:path";
import { chromium, type Page } from "playwright";

const outDir = process.env.CARD_ARTIFACT_DIR ?? "/opt/cursor/artifacts";
const base = (process.env.COUNTRIES_BASE ?? "http://localhost:3000").replace(/\/$/, "");

const COUNTRY = {
  PT: { en: "Portugal", ru: "Порту" },
  GE: { en: "Georgia", ru: "Грузи" },
  JP: { en: "Japan", ru: "Япони" },
} as const;

async function openMarkSheet(page: Page, lang: "en" | "ru", code: keyof typeof COUNTRY) {
  await page.goto(`${base}/${lang}/countries`, { waitUntil: "networkidle" });
  await page.evaluate(() => {
    localStorage.clear();
    sessionStorage.clear();
  });
  await page.reload({ waitUntil: "networkidle" });
  const search = page.getByRole("searchbox");
  await search.fill(COUNTRY[code][lang]);
  await page.getByRole("button", { name: new RegExp(COUNTRY[code][lang], "i") }).first().click();
  const been = lang === "ru" ? "Был(а)" : "Been";
  await page.getByRole("button", { name: been }).click();
  await page.getByRole("dialog").waitFor({ state: "visible" });
  await page.waitForSelector("[data-mark-preview]", { state: "visible" });
  await page.waitForTimeout(400);
}

async function main() {
  fs.mkdirSync(outDir, { recursive: true });
  const browser = await chromium.launch();
  const viewports = [
    { vw: 360, vh: 740 },
    { vw: 390, vh: 844 },
    { vw: 1280, vh: 800 },
  ] as const;
  const langs = ["en", "ru"] as const;
  const codes = ["PT", "GE", "JP"] as const;

  for (const lang of langs) {
    for (const code of codes) {
      for (const { vw, vh } of viewports) {
        const page = await browser.newPage({ viewport: { width: vw, height: vh } });
        await openMarkSheet(page, lang, code);
        const file = `country-mark-sheet-${lang}-${code}-${vw}x${vh}-square.png`;
        await page.screenshot({ path: path.join(outDir, file), fullPage: false });
        console.log(path.join(outDir, file));
        await page.close();
      }
    }
  }
  await browser.close();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});