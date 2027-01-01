import fs from "node:fs";
import path from "node:path";
import { auditCountryPhotos, missingCountryPhotoCodes } from "../lib/countries/country-photos";
import { countryName } from "../lib/countries/list";

const out = process.env.ARTIFACT_DIR ?? "/opt/cursor/artifacts";
const audit = auditCountryPhotos();
const missing = missingCountryPhotoCodes();
const lines = [
  `All countries: ${audit.withPhoto} / ${audit.total} (${((audit.withPhoto / audit.total) * 100).toFixed(1)}%)`,
  `Popular (Europe + top travel/relocation): ${audit.popularWithPhoto} / ${audit.popularTotal} (${((audit.popularWithPhoto / audit.popularTotal) * 100).toFixed(1)}%)`,
  "",
];
if (audit.popularMissing.length) {
  lines.push(`Popular missing photos (${audit.popularMissing.length}): ${audit.popularMissing.map((c) => c.code).join(", ")}`);
  lines.push("");
}
lines.push(`Missing photos (${missing.length}):`);
for (const code of missing) {
  lines.push(`  ${code} — ${countryName(code, "en")} / ${countryName(code, "ru")}`);
}
fs.mkdirSync(out, { recursive: true });
const file = path.join(out, "country-photo-gaps.txt");
fs.writeFileSync(file, `${lines.join("\n")}\n`);
console.log(file);
console.log(lines.slice(0, 3).join("\n"));