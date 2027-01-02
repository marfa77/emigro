/**
 * Local or preview timing for country mark cards. Example:
 * BASE=https://your-preview.vercel.app npx tsx scripts/bench-country-mark-card.ts
 */
const BASE = (process.env.BASE ?? "http://localhost:3000").replace(/\/$/, "");
const VERCEL_SHARE = process.env.VERCEL_SHARE?.trim();

const COUNTRIES = ["MA", "PT", "GE", "TH", "JP"] as const;

type Row = { url: string; ms: number; bytes: number; cache?: string | null };

function withShare(path: string): string {
  if (!VERCEL_SHARE) return path;
  return `${path}${path.includes("?") ? "&" : "?"}_vercel_share=${encodeURIComponent(VERCEL_SHARE)}`;
}

async function timed(path: string): Promise<Row> {
  const url = `${BASE}${withShare(path)}`;
  const start = performance.now();
  const res = await fetch(url);
  const buf = Buffer.from(await res.arrayBuffer());
  return {
    url: path,
    ms: Math.round(performance.now() - start),
    bytes: buf.length,
    cache: res.headers.get("x-vercel-cache") ?? res.headers.get("cf-cache-status"),
  };
}

async function main() {
  const fmt = (n: number, total: number, c: number) =>
    `format=story&lang=en&n=${n}&total=${total}&continents=${c}`;
  console.log("BASE", BASE);
  for (const code of COUNTRIES) {
    const q = fmt(COUNTRIES.indexOf(code) + 1, COUNTRIES.indexOf(code) + 1, 2);
    const full = `/api/og/countries/mark/${code}.jpg?${q}`;
    const preview = `/api/og/countries/mark/${code}.webp?${q}&preview=1`;
    const a = await timed(full);
    const b = await timed(full);
    const p1 = await timed(preview);
    const p2 = await timed(preview);
    console.log(code, {
      fullFirst: a,
      fullRepeat: b,
      previewFirst: p1,
      previewRepeat: p2,
      cacheControl: (await fetch(`${BASE}${full}`, { method: "HEAD" })).headers.get("cache-control"),
    });
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});