import assert from "node:assert/strict";
import {
  CAMINO_STORY_GUIDE_SLUG,
  getStorySubmitVariant,
  STORY_SUBMIT_PAGE_COPY,
} from "../lib/stories/submit-context";

assert.equal(getStorySubmitVariant(""), "relocation");
assert.equal(getStorySubmitVariant("vnj-germaniya-2026"), "relocation");
assert.equal(getStorySubmitVariant(CAMINO_STORY_GUIDE_SLUG), "camino");
assert.ok(STORY_SUBMIT_PAGE_COPY.camino.heading.includes("Camino"));
assert.ok(!STORY_SUBMIT_PAGE_COPY.relocation.heading.includes("Camino"));

console.log("story-submit-context OK");