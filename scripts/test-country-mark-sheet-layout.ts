import assert from "node:assert/strict";
import {
  countryMarkOnScreenMinPx,
  countryMarkSheetPreviewSize,
} from "../lib/countries/country-mark-layout";

function cardArea(viewportW: number, viewportH: number): { w: number; h: number } {
  const sheetH = Math.floor(viewportH * 0.92);
  const header = 32;
  const footer = 118;
  const h = sheetH - header - footer;
  const w = viewportW - 24;
  return { w, h };
}

function assertViewport(name: string, w: number, h: number) {
  const area = cardArea(w, h);
  assert.ok(area.h > 0 && area.w > 0, `${name} preview slot must be positive`);
  const size = countryMarkSheetPreviewSize("square", area.w, area.h);
  assert.ok(size.height > 0 && size.width > 0, `${name} square preview size`);
  assert.ok(size.height <= area.h + 1 && size.width <= area.w + 1, `${name} square must fit`);
  const minPx = countryMarkOnScreenMinPx(size.width, "square");
  assert.ok(minPx >= 10.9, `${name} square min text ${minPx.toFixed(2)}px`);
}

assertViewport("360x740", 360, 740);
assertViewport("390x844", 390, 844);
assertViewport("1280x800", 1280, 800);

console.log("country-mark-sheet-layout: ok");