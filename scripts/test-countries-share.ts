import assert from "node:assert/strict";
import type { Marks } from "../lib/countries/marks";
import { countriesStart } from "../lib/countries/bot";
import { cardText, fitNames, isToken, planYear, recapYear } from "../lib/countries/card";
import { isRoundYears, roundYears, travelPace } from "../lib/countries/pace";
import { createShareToken, handleShare, loadCard, shareLinks, supabaseShareRepo, type ShareRepo, type ShareRow } from "../lib/countries/share";
import { preparedCard } from "../lib/countries/share-message";
import { signBotEntry } from "../lib/telegram/site-session";

for (const name of ["EMIGRO_EBOT_TOKEN", "EMIGRO_CHAT_BOT_TOKEN"]) process.env[name] = "1:test";
delete process.env.EMIGRO_COUNTRIES_APP_NAME;

const marks: Record<number, Marks> = { 7: { PT: "lived", ES: "been", JP: "want", BR: "want", BE: "through" }, 9: { JP: "want" } };
const rows: ShareRow[] = [];
const repo: ShareRepo = {
  marks: async (id) => marks[id] ?? {},
  active: async (id, kind) => rows.find((r) => r.tg_user_id === id && r.kind === kind && !r.disabled_at) ?? null,
  save: async (row) => {
    const at = rows.findIndex((r) => r.token === row.token);
    if (at < 0) rows.push(row);
    else rows[at] = row;
  },
  byToken: async (token) => rows.find((r) => r.token === token) ?? null,
  disable: async (id, kind) => rows.forEach((r) => r.tg_user_id === id && r.kind === kind && (r.disabled_at = "now")),
};

type Link = { token: string; url: string; showName: boolean; showPace: boolean; codes?: string[]; year?: number };
const call = async (id: number | null, method: string, body?: unknown) => {
  const headers: Record<string, string> = id ? { "x-emigro-bot-entry": signBotEntry({ id, first_name: "Ann" })! } : {};
  const res = await handleShare(new Request("https://x.test", { method, headers, body: body ? JSON.stringify(body) : undefined }), repo);
  return { status: res.status, json: (await res.json()) as { link?: Link; map?: Link | null; year?: Link | null; plan?: Link | null } };
};

async function main() {
  // Tokens fit Telegram's startapp and start values and can't be guessed
  const tokens = new Set(Array.from({ length: 500 }, () => createShareToken()));
  assert.equal(tokens.size, 500);
  for (const t of tokens) assert.match(t, /^[A-Za-z0-9_-]{22}$/);

  // The plan is for the year people are talking about
  assert.equal(planYear(new Date("2026-12-30")), 2027);
  assert.equal(planYear(new Date("2027-01-15")), 2027);
  assert.equal(planYear(new Date("2027-09-30")), 2027);
  assert.equal(planYear(new Date("2027-11-02")), 2028);

  assert.equal((await call(null, "POST", { kind: "map" })).status, 401);
  assert.deepEqual((await call(7, "GET")).json, { map: null, year: null, plan: null });

  // Map: visited only, name only when asked
  const map = (await call(7, "POST", { kind: "map", showName: false })).json.link!;
  const card = await loadCard(map.token, repo);
  assert.deepEqual(card, { kind: "map", name: null, countries: ["PT", "ES"] });
  assert.doesNotMatch(JSON.stringify(card), /JP|BR|BE|lived|want|7/);
  const named = (await call(7, "POST", { kind: "map", showName: true })).json.link!;
  assert.equal(named.token, map.token, "one link per person, not a new one each time");
  assert.equal((await loadCard(map.token, repo))?.name, "Ann");

  // Where the person lived is shown only when asked
  await call(7, "POST", { kind: "map", showLived: true });
  const lived = (await loadCard(map.token, repo))!;
  assert.deepEqual(lived, { kind: "map", name: null, countries: ["PT", "ES"], lived: ["PT"] });
  assert.equal(cardText(lived, "ru"), "Посещено: 2 страны. Где жил(а): Португалия. А сколько у тебя?");
  await call(7, "POST", { kind: "map", showName: true });
  assert.equal("lived" in (await loadCard(map.token, repo))!, false);

  assert.equal((await call(7, "POST", { kind: "plan", codes: ["JP"], showName: false })).status, 400, "new plan cards are disabled");
  assert.equal((await call(7, "POST", { kind: "year", codes: ["PT"] })).status, 400, "new year recap cards are disabled");

  const planToken = createShareToken("plan");
  await repo.save({
    token: planToken,
    tg_user_id: 7,
    first_name: null,
    kind: "plan",
    plan_year: planYear(new Date()),
    plan_codes: ["JP"],
    years_left: null,
    show_lived: false,
    disabled_at: null,
  });
  const planCard = await loadCard(planToken, repo);
  assert.deepEqual(planCard, { kind: "plan", name: null, year: planYear(new Date()), countries: ["JP"] });
  assert.doesNotMatch(JSON.stringify(planCard), /BR|PT|ES/);
  assert.notEqual(planToken, map.token);

  assert.equal(fitNames(["JP", "GE"], 58, "en"), "Japan and Georgia");
  assert.equal(fitNames(["JP", "VC", "CF", "GE"], 30, "en"), "Japan and 3 more");

  // Pace: only a rounded number gets in, and it leaves the card as soon as it is switched off
  const paced = (await call(7, "POST", { kind: "map", yearsLeft: 150 })).json.link!;
  assert.equal(paced.showPace, true);
  const pacedCard = (await loadCard(paced.token, repo))!;
  assert.deepEqual(pacedCard, { kind: "map", name: null, countries: ["PT", "ES"], yearsLeft: 150 });
  assert.equal(cardText(pacedCard, "en"), "I’ve been to 2 countries. The rest will take about 150 more years. How many have you been to?");
  for (const yearsLeft of [146, 0, -10, 10.5, "150", 1e9]) assert.equal((await call(7, "POST", { kind: "map", yearsLeft })).status, 400, String(yearsLeft));
  assert.equal((await call(7, "POST", { kind: "plan", codes: ["JP"], yearsLeft: 150 })).status, 400);
  await call(7, "POST", { kind: "map", showName: true });
  assert.equal("yearsLeft" in (await loadCard(paced.token, repo))!, false);
  // From the card alone, an adult's age stays at least eight years wide
  for (const visited of [5, 34, 60, 120])
    for (const age of [25, 34, 48, 70]) {
      const shown = roundYears(travelPace(visited, age)!.yearsLeft);
      assert.ok(isRoundYears(shown));
      const fits = Array.from({ length: 110 }, (_, i) => i + 1).filter((a) => roundYears(travelPace(visited, a)!.yearsLeft) === shown);
      assert.ok(fits.includes(age) && fits.length >= 8, `${visited} countries, age ${age}: ${fits.length} ages fit`);
    }

  // Legacy year recap links still load; new ones can't be created
  assert.equal(recapYear(new Date("2026-12-30")), 2026);
  assert.equal(recapYear(new Date("2027-01-10")), 2026);
  const recapToken = createShareToken("year");
  await repo.save({
    token: recapToken,
    tg_user_id: 7,
    first_name: null,
    kind: "year",
    plan_year: recapYear(),
    plan_codes: ["PT", "MA"],
    years_left: null,
    show_lived: false,
    disabled_at: null,
  });
  assert.match(recapToken, /^y_[A-Za-z0-9_-]{22}$/);
  assert.ok(isToken(recapToken) && !isToken(`x_${"T".repeat(22)}`));
  assert.ok(`c_${recapToken}`.length <= 64 && `ce_${recapToken}`.length <= 64, "fits Telegram's start value");
  assert.deepEqual(await loadCard(recapToken, repo), { kind: "year", name: null, year: recapYear(), countries: ["PT", "MA"] });
  const recapBot = await countriesStart(`/start c_${recapToken}`, repo);
  assert.equal(recapBot?.photo, null, "legacy year cards are not pushed in the bot anymore");
  assert.equal(recapBot?.button.text, "Сделать свою карту");
  await call(7, "DELETE", { kind: "year" });
  assert.equal(await loadCard(recapToken, repo), null);
  assert.ok(await loadCard(planToken, repo));

  // Refused
  for (const body of [{ kind: "x" }, { kind: "plan", codes: ["JP"] }, { kind: "year", codes: ["PT"] }])
    assert.equal((await call(7, "POST", body)).status, 400, JSON.stringify(body));
  assert.equal((await call(9, "POST", { kind: "map" })).status, 400, "nothing visited, nothing to share");
  assert.equal(await loadCard("nope", repo), null);

  // Turning a link off stops it for good; a new share gets a new link
  assert.equal((await call(9, "DELETE", { kind: "map" })).status, 200);
  assert.ok(await loadCard(map.token, repo), "another person can't turn it off");
  await call(7, "DELETE", { kind: "map" });
  assert.equal(await loadCard(map.token, repo), null);
  assert.ok(await loadCard(planToken, repo));
  const again = (await call(7, "POST", { kind: "map", showName: false })).json.link!;
  assert.notEqual(again.token, map.token);

  // Text and links
  assert.equal(cardText({ kind: "map", name: "Ann", countries: ["PT"] }, "en"), "Ann has been to 1 country. How many have you been to?");
  assert.equal(cardText({ kind: "map", name: null, countries: ["PT", "ES"] }, "en"), "I’ve been to 2 countries. How many have you been to?");
  assert.equal(
    cardText({ kind: "plan", name: null, year: 2027, countries: ["JP", "BR"] }, "en"),
    "My 2027 plan: Japan and Brazil. Where are you going?"
  );
  assert.equal(
    cardText({ kind: "plan", name: "Ann", year: 2027, countries: ["JP", "US"] }, "en"),
    "Ann’s 2027 plan: Japan and United States. Where are you going?"
  );
  assert.equal(shareLinks("T".repeat(22), "ru").bot, `https://t.me/emigro_ebot?start=c_${"T".repeat(22)}`);
  assert.equal(shareLinks("T".repeat(22), "en").bot, `https://t.me/emigro_ebot?start=ce_${"T".repeat(22)}`);
  process.env.EMIGRO_COUNTRIES_APP_NAME = "countries";
  assert.equal(shareLinks("T".repeat(22), "ru").bot, `https://t.me/emigro_ebot/countries?startapp=${"T".repeat(22)}`);

  const message = preparedCard({ kind: "map", name: "Ann", countries: ["PT"] }, "T".repeat(22), "en");
  assert.match(message.photo_url, /^https:\/\/.+\.jpg\?format=wide&lang=en&v=\w+$/);
  assert.equal(message.reply_markup.inline_keyboard[0]![0]!.text, "Compare with mine");

  // Bot: a friend's card opens the app with that card; other messages are left to the calendar
  const start = await countriesStart(`/start c_${planToken}`, repo);
  assert.equal(start?.photo, null, "legacy plan cards are not pushed in the bot anymore");
  assert.match(start!.button.web_app.url, /\/ru\/countries$/);
  assert.match((await countriesStart(`/start ce_${planToken}`, repo))!.button.web_app.url, /\/en\/countries$/);
  assert.match((await countriesStart("/start map_en", repo))!.button.web_app.url, /\/en\/countries$/);
  assert.equal((await countriesStart(`/start c_${map.token}`, repo))?.photo, null, "a link that is off shows nothing");
  assert.ok(await countriesStart("/start map", repo));
  for (const other of ["/start", "/start porto-jazz-night-2027", "map", "/start c_short"]) assert.equal(await countriesStart(other, repo), null, other);

  // Russian
  const inRussian = (n: number) => cardText({ kind: "map", name: null, countries: Array(n).fill("PT") }, "ru");
  assert.deepEqual([1, 3, 11, 22].map((n) => inRussian(n).split(". ")[0]), ["Посещено: 1 страна", "Посещено: 3 страны", "Посещено: 11 стран", "Посещено: 22 страны"]);
  assert.equal(
    cardText({ kind: "year", name: null, year: 2026, countries: ["PT", "KR"] }, "ru"),
    "Мой 2026 в странах: Португалия и Южная Корея. 2 страны за год. Куда дальше в 2027?"
  );
  assert.equal(cardText({ kind: "plan", name: null, year: 2027, countries: ["JP"] }, "ru"), "Мой план на 2027: Япония. А ты куда?");

  // Pace
  assert.deepEqual(travelPace(34, 34, 2026), { yearsLeft: 163, finish: 2189, oneMore: 82 });
  assert.equal(travelPace(197, 40, 2026)?.yearsLeft, 0);
  for (const [n, y] of [[0, 30], [5, 0], [5, 111], [5, NaN]] as const) assert.equal(travelPace(n, y, 2026), null);

  // Every read skips Next's cache, or a link that is off would still open
  process.env.NEXT_PUBLIC_SUPABASE_URL = "https://db.test";
  process.env.SUPABASE_SERVICE_ROLE_KEY = "test";
  const realFetch = globalThis.fetch;
  const modes: unknown[] = [];
  globalThis.fetch = async (_input, init) => {
    modes.push(init?.cache);
    return Response.json([]);
  };
  await supabaseShareRepo().byToken(planToken);
  await supabaseShareRepo().marks(7);
  globalThis.fetch = realFetch;
  assert.deepEqual(modes, ["no-store", "no-store"]);

  console.log("countries share: ok");
}
main().catch((err) => {
  console.error(err);
  process.exit(1);
});
