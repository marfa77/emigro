/**
 * Unlock sheet screenshots (360×740, 390×844, 1280×800; en + ru; square + story).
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
  await page.waitForTimeout(350);
}

async function setFormat(page: Page, lang: "en" | "ru", format: "square" | "story") {
  const label = format === "square" ? (lang === "ru" ? "Квадрат" : "Square") : lang === "ru" ? "Stories" : "Story";
  await page.getByRole("group").getByRole("button", { name: label }).click();
  await page.waitForTimeout(200);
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
  const formats = ["square", "story"] as const;

  for (const lang of langs) {
    for (const { vw, vh } of viewports) {
      for (const format of formats) {
        const page = await browser.newPage({ viewport: { width: vw, height: vh } });
        await openMarkSheet(page, lang);
        if (format === "story") await setFormat(page, lang, "story");
        const file = `country-mark-sheet-${lang}-${vw}x${vh}-${format}.png`;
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