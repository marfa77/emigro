import assert from "node:assert/strict";
import {
  countryMarkSheetPreviewFormat,
  countryMarkSheetPreviewSize,
  countryMarkStoryTitlePx,
  MARK_STORY,
} from "../lib/countries/country-mark-layout";

/** Approximate card area inside unlock sheet (px) after compact chrome. */
function cardArea(viewportW: number, viewportH: number): { w: number; h: number } {
  const sheetH = Math.floor(viewportH * 0.92);
  const header = 36;
  const footer = 128;
  const pad = 12;
  const h = sheetH - header - footer - pad;
  const w = viewportW - 24;
  return { w, h };
}

function assertViewport(name: string, w: number, h: number) {
  const area = cardArea(w, h);
  const format = countryMarkSheetPreviewFormat(area.w, area.h);
  const size = countryMarkSheetPreviewSize(format, area.w, area.h);
  assert.ok(size.height <= area.h + 1 && size.width <= area.w + 1, `${name} card must fit box`);
  const titlePx = countryMarkStoryTitlePx(format === "story" ? size.width : 0);
  if (format === "story") {
    assert.ok(titlePx >= 11 - 0.05, `${name} story title ${titlePx}px`);
  }
}

assertViewport("360x740", 360, 740);
assertViewport("390x844", 390, 844);
assertViewport("1280x800", 1280, 800);

const storyW = countryMarkSheetPreviewSize("story", cardArea(360, 740).w, cardArea(360, 740).h).width;
assert.ok(countryMarkStoryTitlePx(storyW) >= 11 || countryMarkSheetPreviewFormat(cardArea(360, 740).w, cardArea(360, 740).h) === "square");

console.log("country-mark-sheet-layout: ok", { storyMinTitle: (MARK_STORY.titleSize / MARK_STORY.w) * storyW });