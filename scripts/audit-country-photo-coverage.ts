import { auditCountryPhotos, missingCountryPhotoCodes } from "../lib/countries/country-photos";
import { countryName } from "../lib/countries/list";

const audit = auditCountryPhotos();
const missing = missingCountryPhotoCodes();

console.log(`All countries: ${audit.withPhoto} / ${audit.total} (${((audit.withPhoto / audit.total) * 100).toFixed(1)}%)`);
console.log(
  `Popular (Europe + top travel/relocation): ${audit.popularWithPhoto} / ${audit.popularTotal} (${((audit.popularWithPhoto / audit.popularTotal) * 100).toFixed(1)}%)`
);
if (audit.popularMissing.length) {
  console.log(`Popular missing photos (${audit.popularMissing.length}): ${audit.popularMissing.map((c) => c.code).join(", ")}`);
}
console.log(`Rare / fallback OK (${missing.length} without photo):`);
for (const code of missing) {
  console.log(`  ${code} — ${countryName(code, "en")} / ${countryName(code, "ru")}`);
}