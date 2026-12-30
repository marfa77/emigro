import assert from "node:assert/strict";
import {
  CAMINO_STORY_GUIDE_SLUG,
  CAMINO_STORY_GUIDE_SLUG_EN,
  getStorySubmitVariant,
  isCaminoStoryGuideSlug,
  STORY_SUBMIT_PAGE_COPY,
} from "../lib/stories/submit-context";

assert.equal(getStorySubmitVariant(""), "relocation");
assert.equal(getStorySubmitVariant("vnj-germaniya-2026"), "relocation");
assert.equal(getStorySubmitVariant(CAMINO_STORY_GUIDE_SLUG), "camino");
assert.equal(getStorySubmitVariant(CAMINO_STORY_GUIDE_SLUG_EN), "camino");
assert.ok(isCaminoStoryGuideSlug(CAMINO_STORY_GUIDE_SLUG_EN));
assert.ok(STORY_SUBMIT_PAGE_COPY.camino.heading.includes("Camino"));
assert.ok(!STORY_SUBMIT_PAGE_COPY.relocation.heading.includes("Camino"));

console.log("story-submit-context OK");