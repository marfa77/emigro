import assert from "node:assert/strict";

/** Guard: mark cards are CDN-public; stats in the URL are counts only (no user id). */
const MARK_CACHE = "public, max-age=86400, s-maxage=604800, stale-while-revalidate=86400";

function cacheControlForMarkUrl(url: string): string {
  const u = new URL(url);
  assert.ok(!u.searchParams.has("token"));
  assert.ok(!u.searchParams.has("tg_user"));
  return MARK_CACHE;
}

function main() {
  const samples = [
    "https://emigro.info/api/og/countries/mark/MA.jpg?format=story&lang=en&n=3&total=12&continents=2",
    "https://emigro.info/api/og/countries/mark/PT.webp?format=story&lang=ru&n=1&total=1&continents=1&preview=1",
  ];
  for (const url of samples) {
    const cc = cacheControlForMarkUrl(url);
    assert.match(cc, /^public,/);
    assert.ok(cc.includes("s-maxage"));
    assert.ok(!cc.includes("private"));
  }
  console.log("country mark cache policy: ok");
}

main();