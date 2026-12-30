import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { COUNTRIES, COUNTRY_BY_CODE, countryFlag, searchCountries } from "../lib/countries/list";
import { clampView, fitFrame, zoomView } from "../lib/countries/view";
import { compareMarks, countContinents, countVisited, parseMarks, setMark, tapMark, type Marks } from "../lib/countries/marks";

// List
assert.equal(COUNTRIES.length, 197);
assert.equal(new Set(COUNTRIES.map((c) => c.code)).size, 197);
assert.equal(new Set(COUNTRIES.map((c) => c.name)).size, 197);
assert.equal(new Set(COUNTRIES.map((c) => c.ru)).size, 197);
assert.equal(countryFlag("PT"), "🇵🇹");
for (const c of COUNTRIES) assert.match(c.ru, /^[А-ЯЁ][А-Яа-яЁё’ -]+$/, c.code);
for (const [query, code] of [["сша", "US"], ["америка", "US"], ["Голландия", "NL"], ["кот-д'ивуар", "CI"], ["portugal", "PT"], ["киргизия", "KG"]])
  assert.ok(searchCountries(query!, undefined, "ru").some((c) => c.code === code), query);
assert.equal(searchCountries("", undefined, "ru")[0]?.code, "AU");
for (const code of ["XK", "TW", "PS", "VA", "TV", "UA"]) assert.ok(COUNTRY_BY_CODE.has(code), code);
for (const code of ["GF", "GL", "HK"]) assert.ok(!COUNTRY_BY_CODE.has(code), code);
assert.deepEqual(searchCountries("cote").map((c) => c.code), ["CI"]);
assert.ok(searchCountries("  PORT ").some((c) => c.code === "PT"));

// Counting
const marks: Marks = { PT: "lived", ES: "been", JP: "want", BE: "through" };
assert.equal(countVisited(marks), 2);
assert.equal(countContinents(marks), 1);

// Taps never erase a status chosen on purpose
const frozen = Object.freeze({ ...marks }) as Marks;
assert.deepEqual(tapMark({}, "PT"), { marks: { PT: "been" } });
assert.deepEqual(tapMark({ PT: "been" }, "PT"), { marks: {} });
assert.deepEqual(tapMark(frozen, "PT"), { choose: "PT" });
assert.deepEqual(tapMark(frozen, "JP"), { choose: "JP" });
assert.deepEqual(setMark(frozen, "ES", null), { PT: "lived", JP: "want", BE: "through" });
assert.equal(setMark(frozen, "FR", "want").FR, "want");

// Saved data can be damaged or outdated
assert.deepEqual(parseMarks({ PT: "been", ZZ: "been", ES: "x" }), { PT: "been" });
for (const bad of [null, undefined, "PT", 5, ["PT"]]) assert.deepEqual(parseMarks(bad), {});
assert.deepEqual(parseMarks(JSON.parse('{"__proto__":"been","constructor":"been"}')), {});

// Comparison
assert.deepEqual(compareMarks({ PT: "been", ES: "lived", JP: "want" }, { ES: "been", JP: "been", FR: "through" }), {
  both: ["ES"],
  onlyA: ["PT"],
  onlyB: ["JP"],
});

// Map view: [x, y, width, height] in map units
const world: [number, number, number, number] = [0, 0, 2000, 900];
assert.deepEqual(fitFrame([100, 100, 200, 100], 1), [100, 50, 200, 200]);
assert.deepEqual(fitFrame([100, 100, 100, 200], 2), [-50, 100, 400, 200]);
const zoomed = zoomView([0, 0, 2000, 1000], 0.5, [500, 250], world);
assert.deepEqual(zoomed, [250, 125, 1000, 500]);
assert.equal(zoomView([0, 0, 2000, 1000], 0.001, [500, 250], world)[2], 2000 / 12);
assert.equal(zoomView([0, 0, 2000, 1000], 9, [500, 250], world)[2], 2000);
assert.deepEqual(clampView([-300, 700, 500, 250], world), [0, 650, 500, 250]);
assert.deepEqual(clampView([40, 9, 2000, 1000], world), [0, -50, 2000, 1000]);

// Map
type MapData = {
  width: number;
  height: number;
  shapes: { code: string | null; d: string }[];
  points: { code: string; x: number; y: number }[];
  frames: Record<string, number[]>;
  fixtures: Record<"simferopol" | "cayenne", [number, number]>;
};
const file = readFileSync(path.join(__dirname, "../lib/countries/map-data.json"), "utf8");
const map = JSON.parse(file) as MapData;
assert.ok(file.length < 600_000, `map is ${file.length} bytes`);
const drawn = map.shapes.flatMap((s) => (s.code ? [s.code] : []));
assert.equal(new Set(drawn).size, drawn.length, "one shape per country");
const reachable = new Set([...drawn, ...map.points.map((p) => p.code)]);
assert.deepEqual(COUNTRIES.filter((c) => !reachable.has(c.code)).map((c) => c.code), []);
assert.deepEqual([...reachable].filter((code) => !COUNTRY_BY_CODE.has(code)), []);
for (const region of ["World", "Europe", "Asia", "Africa", "Americas", "Oceania"]) assert.equal(map.frames[region]?.length, 4, region);

function contains(code: string, [x, y]: [number, number]): boolean {
  let inside = false;
  for (const ring of map.shapes.find((s) => s.code === code)!.d.split("M").slice(1)) {
    const p = ring.replace("Z", "").split("L").map((pair) => pair.split(",").map(Number));
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const [ax, ay] = p[i]!;
      const [bx, by] = p[j]!;
      if (ay! > y !== by! > y && x < ((bx! - ax!) * (y - ay!)) / (by! - ay!) + ax!) inside = !inside;
    }
  }
  return inside;
}
assert.ok(contains("UA", map.fixtures.simferopol), "Crimea is part of Ukraine");
assert.ok(!contains("RU", map.fixtures.simferopol), "Crimea is not part of Russia");
assert.ok(!contains("FR", map.fixtures.cayenne), "France does not colour South America");

console.log("countries: ok");
