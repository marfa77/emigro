import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { CAMINO_COMMUNITY_GOING_SLUG } from "../lib/camino/community";
import { isStandaloneGoingSlug } from "../lib/events/going-allowlist";

assert.ok(CAMINO_COMMUNITY_GOING_SLUG.length > 0);
assert.equal(isStandaloneGoingSlug(CAMINO_COMMUNITY_GOING_SLUG), true);

const goingSectionSrc = fs.readFileSync(path.join(process.cwd(), "components/camino/CaminoGoingSection.tsx"), "utf8");
assert.match(goingSectionSrc, /GoingBlock slug=\{CAMINO_COMMUNITY_GOING_SLUG\}/);
assert.doesNotMatch(goingSectionSrc, /slug=\{locale/i);
assert.doesNotMatch(goingSectionSrc, /slug:\s*locale/i);

const enPage = fs.readFileSync(path.join(process.cwd(), "app/en/camino/page.tsx"), "utf8");
const ruPage = fs.readFileSync(path.join(process.cwd(), "app/ru/camino/page.tsx"), "utf8");
assert.match(enPage, /CaminoGoingSection/);
assert.match(ruPage, /CaminoGoingSection/);

console.log("camino-going-shared-list OK", CAMINO_COMMUNITY_GOING_SLUG);