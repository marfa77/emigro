import fs from "fs";
import path from "path";
import { renderCountryMarkCard } from "../lib/countries/country-mark-card";
import { measureCountryMarkTitleContrast } from "../lib/countries/country-mark-contrast";
import { DEFAULT_MARK_STATS } from "../lib/countries/country-mark-types";

const outDir = process.env.MARK_EXPORT_DIR ?? "/opt/cursor/artifacts/countries-mark";

async function main() {
  fs.mkdirSync(outDir, { recursive: true });
  const stats = DEFAULT_MARK_STATS;
  const rows: string[] = ["| variant | min | p5 | %<4.5 |", "|---|---:|---:|---:|"];
  for (const lang of ["en", "ru"] as const) {
    for (const format of ["square", "story"] as const) {
      const { buffer } = await renderCountryMarkCard("PT", lang, format, stats, "full");
      const name = `after-pt-${lang}-${format}.jpg`;
      fs.writeFileSync(path.join(outDir, name), buffer);
      const m = await measureCountryMarkTitleContrast(buffer, format, lang);
      rows.push(
        `| ${lang}/${format} | ${m.min.toFixed(2)}:1 | ${m.p5.toFixed(2)}:1 | ${(m.below * 100).toFixed(1)}% |`
      );
    }
  }
  fs.writeFileSync(path.join(outDir, "contrast-after.md"), rows.join("\n") + "\n");
  console.log("exported to", outDir);
  console.log(rows.join("\n"));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});