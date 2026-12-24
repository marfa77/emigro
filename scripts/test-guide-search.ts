import assert from "node:assert/strict";
import { getGuideCategories } from "@/lib/guides/categories";
import { listGuides } from "@/lib/guides/load";
import { searchGuides } from "@/lib/guides/search";

const guides = listGuides();
const top = (query: string, n = 1) => searchGuides(guides, query).slice(0, n).map((g) => g.slug);
const CAMINO = "put-santyago-porto-camino-portugues-2026";

for (const query of ["камино", "Камино", "путь камино", "camino", "сантьяго", "Santiago", "путь Сантьяго", "гайд по камино"]) {
  assert.deepEqual(top(query), [CAMINO], query);
}
const expected: Array<[string, string, number]> = [
  ["nif", "nif-porto-kak-poluchit-2026", 3],
  ["ниф", "nif-porto-kak-poluchit-2026", 3],
  ["ВНЖ Испания", "vnj-ispaniya-2026", 5],
  ["внж в испании", "vnj-ispaniya-2026", 5],
  ["польша", "vnj-polsha-2026", 5],
  ["водительские права", "zamena-voditelskih-prav-portugaliya-2026", 3],
  ["налоги", "nalogi-pri-pereezde-v-evropu-2026", 8],
  ["ягуар", "kupit-avto-portugaliya-2026", 1],
  ["jaguar", "kupit-avto-portugaliya-2026", 1],
  ["машина", "kupit-avto-portugaliya-2026", 3],
  ["купить машину", "kupit-avto-portugaliya-2026", 1],
  ["купить авто", "kupit-avto-portugaliya-2026", 1],
  ["renovação", "prodlenie-vnzh-portugaliya-aima-2026", 2],
];
for (const [query, slug, n] of expected) assert.ok(top(query, n).includes(slug), `${query}: ${top(query, n).join(", ")}`);
for (const query of ["", "  ", "ъъъъ", "%%%"]) assert.equal(searchGuides(guides, query).length, 0, `empty for "${query}"`);

assert.equal(searchGuides(guides, "ягуар").length, 1);
const camino = guides.find((g) => g.slug === CAMINO)!;
assert.deepEqual(getGuideCategories(camino), ["life"]);
const perWord = ["камино", "врач", "машина", "школы", "аренда", "банк", "дубай", "тайланд", "апостиль", "кочевник"].map((q) => `${q}: ${searchGuides(guides, q).length}`);
console.log("ok guide search |", perWord.join(", "), "| life:", guides.filter((g) => getGuideCategories(g).includes("life")).length);
