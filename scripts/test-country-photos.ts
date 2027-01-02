import assert from "node:assert/strict";
import { countryMarkShareText } from "../lib/countries/country-mark-copy";
import { auditCountryPhotos, countryPhotoPath } from "../lib/countries/country-photos";
import { renderCountryMarkCard } from "../lib/countries/country-mark-card";

async function main() {
  const audit = auditCountryPhotos();
  assert.equal(audit.total, 197);
  assert.ok(audit.withPhoto >= 30, `expected corridor/hub photos, got ${audit.withPhoto}`);
  const pt = countryPhotoPath("PT", "story");
  assert.ok(pt?.includes("PT") || pt?.includes("portugal"), `PT photo: ${pt}`);
  assert.equal(audit.popularWithPhoto, audit.popularTotal, `popular gaps: ${audit.popularMissing.map((c) => c.code).join(",")}`);
  assert.equal(countryPhotoPath("ZZ"), null);
  assert.match(countryMarkShareText("JP", "en"), /Japan/);
  assert.match(countryMarkShareText("JP", "ru"), /Япония/);

  const withPhoto = (await renderCountryMarkCard("PT", "en", "wide", { ordinal: 10, total: 10, continents: 3 })).buffer;
  const fallback = (await renderCountryMarkCard("JP", "en", "wide", { ordinal: 5, total: 5, continents: 2 })).buffer;
  assert.ok(withPhoto.length > 10_000);
  assert.ok(fallback.length > 10_000);

  console.log("country photos: ok", `${audit.withPhoto}/${audit.total}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});