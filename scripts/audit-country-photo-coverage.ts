import { auditCountryPhotos, missingCountryPhotoCodes } from "../lib/countries/country-photos";
import { countryName } from "../lib/countries/list";

const audit = auditCountryPhotos();
const missing = missingCountryPhotoCodes();

console.log(`Country photo coverage: ${audit.withPhoto} / ${audit.total} (${((audit.withPhoto / audit.total) * 100).toFixed(1)}%)`);
console.log(`Missing photos (${missing.length}):`);
for (const code of missing) {
  console.log(`  ${code} — ${countryName(code, "en")} / ${countryName(code, "ru")}`);
}