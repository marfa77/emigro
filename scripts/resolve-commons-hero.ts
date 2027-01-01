/**
 * Resolve Wikimedia file names for COMMONS_HERO entries (sleep-heavy; run sparingly).
 */
import { COMMONS_HERO } from "./country-photo-commons-sources";

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function imageUrl(fileName: string): Promise<"ok" | "missing"> {
  const title = `File:${fileName}`;
  const url = new URL("https://commons.wikimedia.org/w/api.php");
  url.searchParams.set("action", "query");
  url.searchParams.set("titles", title);
  url.searchParams.set("prop", "imageinfo");
  url.searchParams.set("iiprop", "url");
  url.searchParams.set("format", "json");
  const res = await fetch(url, { headers: { "user-agent": "EmigroCountryPhotos/1.0" } });
  if (!res.ok) return "missing";
  const json = (await res.json()) as { query?: { pages?: Record<string, { imageinfo?: unknown[] }> } };
  const page = Object.values(json.query?.pages ?? {})[0];
  return page?.imageinfo?.length ? "ok" : "missing";
}

async function searchFile(query: string): Promise<string | null> {
  const url = new URL("https://commons.wikimedia.org/w/api.php");
  url.searchParams.set("action", "query");
  url.searchParams.set("list", "search");
  url.searchParams.set("srsearch", `${query} -svg -logo -map -icon`);
  url.searchParams.set("srnamespace", "6");
  url.searchParams.set("srlimit", "8");
  url.searchParams.set("format", "json");
  const res = await fetch(url, { headers: { "user-agent": "EmigroCountryPhotos/1.0" } });
  if (!res.ok) return null;
  const json = (await res.json()) as { query?: { search?: { title: string }[] }; error?: unknown };
  if (json.error) return null;
  for (const hit of json.query?.search ?? []) {
    const name = hit.title.replace(/^File:/, "");
    if (/\.(svg|gif)$/i.test(name)) continue;
    const st = await imageUrl(name);
    await sleep(800);
    if (st === "ok") return name;
  }
  return null;
}

async function main() {
  const only = process.argv.slice(2);
  for (const [iso, row] of Object.entries(COMMONS_HERO)) {
    if (only.length && !only.includes(iso)) continue;
    await sleep(1200);
    const st = await imageUrl(row.commonsFile);
    if (st === "ok") {
      console.log(`${iso}: ok ${row.commonsFile}`);
      continue;
    }
    const found = await searchFile(row.subject);
    console.log(`${iso}: MISSING ${row.commonsFile} -> ${found ?? "no search hit"}`);
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});