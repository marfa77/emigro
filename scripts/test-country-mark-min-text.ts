import assert from "node:assert/strict";
import {
  countryMarkMinTextPx,
  countryMarkOnScreenMinPx,
  MARK_MIN_TEXT_PX,
  MARK_SQUARE,
  MARK_STORY,
} from "../lib/countries/country-mark-layout";

function assertCanvasText(canvas: typeof MARK_STORY, label: string) {
  const sizes = [canvas.statsSize, canvas.handleSize, canvas.ctaSize, canvas.titleSize];
  for (const px of sizes) {
    assert.ok(px >= MARK_MIN_TEXT_PX, `${label} text ${px}px < ${MARK_MIN_TEXT_PX}`);
  }
}

assertCanvasText(MARK_STORY, "story");
assertCanvasText(MARK_SQUARE, "square");

assert.ok(countryMarkOnScreenMinPx(336, "story") >= 11 - 0.05, "story @336w");
assert.ok(countryMarkOnScreenMinPx(336, "square") >= 11 - 0.05, "square @336w");
assert.ok(countryMarkMinTextPx("square") >= MARK_MIN_TEXT_PX);

console.log("country-mark-min-text: ok");