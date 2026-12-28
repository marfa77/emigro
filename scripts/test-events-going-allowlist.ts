import assert from "node:assert/strict";
import { CAMINO_COMMUNITY_GOING_SLUG } from "../lib/camino/community";
import { isStandaloneGoingSlug } from "../lib/events/going-allowlist";

assert.equal(isStandaloneGoingSlug(CAMINO_COMMUNITY_GOING_SLUG), true);
assert.equal(isStandaloneGoingSlug("manual-some-meetup-2026-04-01"), false);
assert.equal(isStandaloneGoingSlug("not-a-real-slug"), false);

console.log("EVENTS_GOING_ALLOWLIST_OK");