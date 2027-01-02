/**
 * Square-only unlock sheet: layout, min text, OG image HEAD checks.
 * COUNTRIES_BASE=http://localhost:3000 npx tsx scripts/verify-country-mark-sheet-playwright.ts
 */
import assert from "node:assert/strict";
import { chromium, type Page } from "playwright";

const base = (process.env.COUNTRIES_BASE ?? "http://localhost:3000").replace(/\/$/, "");
const MIN_TEXT_PX = 11;

const COUNTRY = {
  PT: { en: "Portugal", ru: "Порту" },
  GE: { en: "Georgia", ru: "Грузи" },
  JP: { en: "Japan", ru: "Япони" },
} as const;

type Code = keyof typeof COUNTRY;
type Lang = "en" | "ru";

const viewports = [
  { name: "360x740", vw: 360, vh: 740 },
  { name: "390x844", vw: 390, vh: 844 },
  { name: "1280x800", vw: 1280, vh: 800 },
] as const;

async function openMarkSheet(page: Page, lang: Lang, code: Code) {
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
  const ogWait = page.waitForResponse(
    (r) => r.url().includes("/api/og/countries/mark/") && r.url().includes("format=square"),
    { timeout: 25_000 }
  );
  await page.getByRole("button", { name: been }).click();
  await page.getByRole("dialog").waitFor({ state: "visible" });
  await page.waitForSelector("[data-mark-preview]", { state: "visible" });
  const ogRes = await ogWait;
  return ogRes.url().replace(/format=square/, "format=");
}

function ogUrl(squareHeadUrl: string, format: "square" | "story" | "wide"): string {
  return squareHeadUrl.replace("format=", `format=${format}`);
}

async function headOk(url: string): Promise<number> {
  const res = await fetch(url, { method: "HEAD", redirect: "follow" });
  return res.status;
}

async function checkCase(page: Page, lang: Lang, code: Code, vw: number, vh: number, label: string) {
  const squareProbe = await openMarkSheet(page, lang, code);
  const squareUrl = ogUrl(squareProbe, "square");
  const storyUrl = ogUrl(squareProbe, "story");
  const wideUrl = ogUrl(squareProbe, "wide");

  const preview = page.locator("[data-mark-preview]");
  const box = await preview.boundingBox();
  assert.ok(box, `${label} preview bounding box`);
  assert.ok(box!.width > 0 && box!.height > 0, `${label} preview ${box!.width}x${box!.height} must be >0`);
  assert.ok(Math.abs(box!.width - box!.height) < 2, `${label} preview should be square (${box!.width}x${box!.height})`);

  const inView = await preview.evaluate((el) => {
    const r = el.getBoundingClientRect();
    const h = window.innerHeight;
    const w = window.innerWidth;
    return r.top >= 0 && r.left >= 0 && r.bottom <= h + 1 && r.right <= w + 1;
  });
  assert.ok(inView, `${label} preview fully in viewport`);

  const minText = await preview.evaluate((root) => {
    const nodes = root.querySelectorAll<HTMLElement>("span, p, div");
    let min = Infinity;
    nodes.forEach((el) => {
      if (!el.textContent?.trim()) return;
      const px = parseFloat(getComputedStyle(el).fontSize);
      if (px > 0 && px < min) min = px;
    });
    return min === Infinity ? 0 : min;
  });
  assert.ok(minText >= MIN_TEXT_PX - 0.05, `${label} min text ${minText.toFixed(2)}px (need ≥${MIN_TEXT_PX})`);

  const dialog = page.getByRole("dialog");
  const dialogBox = await dialog.boundingBox();
  assert.ok(dialogBox && dialogBox.height <= vh + 2, `${label} sheet fits viewport height`);

  const squareStatus = await headOk(squareUrl);
  const storyStatus = await headOk(storyUrl);
  const wideStatus = await headOk(wideUrl);
  assert.equal(squareStatus, 200, `${label} square OG ${squareStatus}`);
  assert.equal(storyStatus, 200, `${label} story OG ${storyStatus}`);
  assert.equal(wideStatus, 200, `${label} wide OG ${wideStatus}`);

  console.log(
    `OK ${label} preview=${Math.round(box!.width)}x${Math.round(box!.height)} minText=${minText.toFixed(2)}px OG=200`
  );
}

async function main() {
  const browser = await chromium.launch();
  const codes: Code[] = ["PT", "GE", "JP"];
  const langs: Lang[] = ["en", "ru"];

  for (const { name, vw, vh } of viewports) {
    for (const lang of langs) {
      for (const code of codes) {
        const page = await browser.newPage({ viewport: { width: vw, height: vh } });
        const label = `${lang}/${code}/${name}`;
        try {
          await checkCase(page, lang, code, vw, vh, label);
        } finally {
          await page.close();
        }
      }
    }
  }
  await browser.close();
  console.log(`verify-country-mark-sheet-playwright: ${viewports.length * langs.length * codes.length} cases passed`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});