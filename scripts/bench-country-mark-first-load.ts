/**
 * Cold first-byte timing for server-rendered mark cards (unique URL per run).
 * BASE=https://preview.vercel.app VERCEL_SHARE=… npx tsx scripts/bench-country-mark-first-load.ts
 */
const BASE = (process.env.BASE ?? "http://127.0.0.1:3001").replace(/\/$/, "");
const VERCEL_SHARE = process.env.VERCEL_SHARE?.trim();
const COUNTRIES = (process.env.CODES ?? "PT,GE,TH,JP,MA").split(",").map((c) => c.trim().toUpperCase());

type Row = {
  code: string;
  kind: string;
  ms: number;
  bytes: number;
  vercelId?: string | null;
  profile?: Record<string, number>;
  cache?: string | null;
};

function withShare(path: string): string {
  const sep = path.includes("?") ? "&" : "?";
  const share = VERCEL_SHARE ? `${sep}_vercel_share=${encodeURIComponent(VERCEL_SHARE)}` : "";
  return `${BASE}${path}${share}`;
}

async function cold(path: string): Promise<Row> {
  const bust = `cold=${Date.now()}-${Math.random().toString(36).slice(2)}`;
  const url = withShare(`${path}${path.includes("?") ? "&" : "?"}${bust}`);
  const start = performance.now();
  const res = await fetch(url);
  const buf = Buffer.from(await res.arrayBuffer());
  let profile: Record<string, number> | undefined;
  const raw = res.headers.get("x-mark-card-profile");
  if (raw) {
    try {
      profile = JSON.parse(raw) as Record<string, number>;
    } catch {
      /* ignore */
    }
  }
  return {
    code: "",
    kind: "",
    ms: Math.round(performance.now() - start),
    bytes: buf.length,
    vercelId: res.headers.get("x-mark-card-vercel-id") ?? res.headers.get("x-vercel-id"),
    profile,
    cache: res.headers.get("x-vercel-cache"),
  };
}

async function main() {
  console.log("BASE", BASE);
  const stats = (i: number) => `format=story&lang=en&n=${i + 1}&total=${i + 1}&continents=2`;
  for (let i = 0; i < COUNTRIES.length; i++) {
    const code = COUNTRIES[i]!;
    const q = stats(i);
    const jpeg = await cold(`/api/og/countries/mark/${code}.jpg?${q}&profile=1`);
    const webp = await cold(`/api/og/countries/mark/${code}.webp?${q}&preview=1&profile=1`);
    const photo = await cold(`/images/countries/${code}.story.webp`);
    console.log(code, {
      cdnPhotoMs: photo.ms,
      cdnPhotoBytes: photo.bytes,
      jpegCold: { ...jpeg, code, kind: "jpeg" },
      webpCold: { ...webp, code, kind: "webp" },
    });
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});