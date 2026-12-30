# Countries Tracker (stage 1) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** An English Telegram mini app where a person marks visited countries on a flat map, shares a card, and a friend who opens it gets a comparison.

**Architecture:** A Next.js page at `/en/countries` over a pre-projected SVG map generated once from Natural Earth, so the browser ships no map library. Marks go through one store interface: local first, then a server API that trusts only signed Telegram `initData`. Share links are random tokens that expose visited countries and an optional first name, nothing else.

**Tech Stack:** Next.js 14 App Router, React 18, Tailwind, Supabase (service role only), `next/og`, Telegram Bot API. Tests are `tsx scripts/test-*.ts` with `node:assert/strict`.

**Spec:** `docs/superpowers/specs/2026-12-30-countries-tracker-design.md`

## Global Constraints

- UI copy is English, sentence case, and lives in `lib/countries/copy.ts`.
- 197 countries: 193 UN members, Vatican, Palestine, Kosovo (`XK`), Taiwan. Crimea belongs to Ukraine. Territories are drawn but not counted or tappable.
- Counted statuses: `been`, `lived`. Not counted: `want`, `through`.
- Palette: sea `#1D4E9E`, land `#4774BA`, been `#F5C542`, lived `#FFFFFF`, want `#8FB0E2`, through `#7F9BCB`, ink `#0F2A57`.
- No new runtime dependency. No illustrations, medals or levels.
- Never trust a user id from the browser. Never log a person's country list.
- Pages are `noindex` until launch; pages with a person's map stay `noindex` forever.
- No migration push, bot change, commit to `main` or deploy without Pavel's explicit yes.

## Review Focus

- Tap on a country that already has Lived/Want/Passed through: opens the status sheet, never erases it (Task 1, `tapMark`).
- Damaged or outdated saved marks: unknown codes and statuses are dropped, the rest survive (Task 1, `parseMarks`).
- Pinch or drag that ends on a country: moves the map and marks nothing (Task 3).
- `initData` older than 24 hours while the app is open: marks stay on the device, the app asks to reopen (Task 4).
- Friend opens their own link, a disabled link, or a link to an empty map: a clear screen, not an error or a self-comparison (Task 6).

## Files

| File | Responsibility |
|---|---|
| `lib/countries/list.ts` | 197 countries: code, name, region |
| `lib/countries/marks.ts` | Statuses, counting, tap rule, parsing, comparison |
| `lib/countries/copy.ts` | All UI strings |
| `lib/countries/map-data.json` | Generated paths, small-country points, region frames |
| `scripts/build-countries-map.cjs` | Generator, run by hand |
| `components/countries/*` | Map, list, status sheet, screen |
| `lib/countries/store.ts` | Load/save marks: device, then server |
| `lib/countries/server.ts`, `share.ts` | Database access, tokens |
| `app/en/countries/**`, `app/api/v1/countries/**` | Pages and API |

---

### Task 1: Countries and marks

**Files:** Create `lib/countries/list.ts`, `lib/countries/marks.ts`; test `scripts/test-countries.ts`; modify `package.json` (`test:countries`).

**Produces:**
- `type Region = "Europe" | "Asia" | "Africa" | "Americas" | "Oceania"`
- `COUNTRIES: readonly { code: string; name: string; region: Region }[]`, `COUNTRY_BY_CODE: ReadonlyMap<string, Country>`
- `type Status = "been" | "lived" | "want" | "through"`, `type Marks = Record<string, Status>`
- `isCounted(s?: Status): boolean`, `countVisited(m: Marks): number`, `countContinents(m: Marks): number`
- `tapMark(m: Marks, code: string): { marks: Marks } | { choose: string }`
- `setMark(m: Marks, code: string, s: Status | null): Marks`
- `parseMarks(raw: unknown): Marks`
- `compareMarks(a: Marks, b: Marks): { both: string[]; onlyA: string[]; onlyB: string[] }`

- [ ] Write failing tests: 197 unique codes with non-empty names; `XK`, `TW`, `PS`, `VA`, `TV`, `UA` present, `GF` and `GL` absent; `{PT: lived, ES: been, JP: want, BE: through}` counts 2 on 1 continent; tap adds `been`, tap on `been` removes, tap on `lived` returns `{choose}`; inputs are not mutated; `parseMarks({PT:"been",ZZ:"been",ES:"x"})` is `{PT:"been"}` and `parseMarks(null)` is `{}`; comparison ignores `want`/`through`.
- [ ] Run `npx tsx scripts/test-countries.ts`, expect module-not-found.
- [ ] Implement. Names come from a fixed table, not `Intl`, so server and phone agree.
- [ ] Rerun, expect `countries: ok`.

### Task 2: Map data

**Files:** Create `scripts/build-countries-map.cjs`, `lib/countries/map-data.json`; extend `scripts/test-countries.ts`.

**Produces:** `{ width: 2000, height: number, shapes: { code: string | null, d: string }[], points: { code, x, y }[], frames: Record<"World" | Region, [x, y, w, h]> }`. `code: null` means territory.

- [ ] Add failing tests: every one of 197 codes has a shape or a point; no code has two shapes; Simferopol (34.1, 44.95) projected with the stored fixture point lies in `UA`, not `RU`; France's shape contains no point in South America; file under 600 KB.
- [ ] Generator takes the folder holding `d3-geo@3`, `topojson-client@3`, `world-atlas@2` as its argument. Equal Earth, rotated -11. Merge Russia's polygon with bounds 32.5–36.6 E, 44.4–46.2 N into Ukraine via `topojson.merge`; fail loudly if it is not found. Split France at Europe's bounds. Add Tuvalu as a point at 179.2 E, 8.5 S. Drop Antarctica.
- [ ] Run it, rerun the tests, expect `countries: ok`.

### Task 3: Main screen

**Files:** Create `lib/countries/copy.ts`, `lib/countries/store.ts`, `components/countries/{CountriesApp,CountriesMap,CountryList,StatusSheet}.tsx`, `app/en/countries/page.tsx`.

**Produces:** `loadLocalMarks(): Marks`, `saveLocalMarks(m: Marks): boolean`; `<CountriesMap marks region onTap />`, reused by Task 6.

- [ ] Map: one finger drags when zoomed, two fingers zoom 1–12x, movement over 8 px cancels the tap. Region buttons animate to `frames`. Points keep one screen size at any zoom.
- [ ] List: search ignores case and accents; row opens the sheet with Been, Lived, Want to go, Passed through, Remove.
- [ ] Empty map shows `Tap the countries you've been to`. Failed save restores the old mark and shows `Couldn't save that. Try again`.
- [ ] Telegram: `ready()`, `expand()`, `disableVerticalSwipes()` when present; safe-area padding. The page also works in a plain browser.
- [ ] Share button stays out until Task 5 makes it work.
- [ ] Verify in the browser at 375 px: tap, drag, region, search, sheet, reload keeps marks, keyboard works, console clean. `npx tsc --noEmit` clean for new files.

### Task 4: Saving to the account

**Files:** Create `supabase/migrations/<ts>_country_tracker.sql`, `lib/countries/server.ts`, `app/api/v1/countries/marks/route.ts`; create `lib/countries/{sync,auth}.ts`, `components/countries/useMarks.ts`; modify `store.ts`; test `scripts/test-countries-api.ts`.

**Produces:** tables `emigro_country_marks (tg_user_id, code, status, updated_at)`, `emigro_country_shares (token, tg_user_id, first_name, kind, plan_year, plan_codes, created_at, disabled_at)`, `emigro_country_compares (share_token, friend_tg_user_id, created_at)`; RLS on, `service_role` only. `GET|POST|DELETE /api/v1/countries/marks`. Identity comes from `x-telegram-init-data`, or `x-emigro-bot-entry` for keyboard buttons, which carry no `initData`. POST takes `{ changes, merge }`: `changes` are single edits, `merge` holds marks made before sign-in and never overrides the account.

- [ ] Failing tests: missing, forged and 25-hour-old `initData` give 401; a user id in the body is ignored; unknown codes are rejected with 400; DELETE clears marks, shares and compares.
- [ ] Implement. First sign-in merges device marks into the account; the account wins on conflict.
- [ ] On 401 the app keeps marks on the device and shows `Reopen the app to save your map`.
- [ ] **Stop: ask Pavel before pushing the migration.**

### Task 5: Share links and the My map card

**Files:** Create `lib/countries/share.ts`, `app/api/v1/countries/share/route.ts`, `app/api/og/countries/[token]/route.tsx`, `components/countries/ShareSheet.tsx`; extend tests.

**Produces:** `createShareToken(): string` (22 URL-safe characters, 128 random bits), `publicShare(token): Promise<{ name: string | null; visited: string[] } | null>`; image route with `?format=story|wide`, 1080×1920 and 1200×630.

- [ ] Failing tests: `publicShare` never returns `want`, `through` or an id (plans go through `publicPlan`); a disabled token returns null; tokens fit a Telegram `startapp` value.
- [ ] Card frames the visited parts of the world, shows both counts, the question, the short address and a QR code that decodes to the link.
- [ ] Share sheet: name on/off, Send in Telegram (`shareMessage`, else share URL), Story (`shareToStory`), Copy link, Save image, Turn off link with the warning that sent images can't be recalled.

### Task 5b: My 2027 plan card

**Files:** Create `components/countries/PlanSheet.tsx`; extend `lib/countries/share.ts`, the share API and the image route.

**Produces:** `publicPlan(token): Promise<{ name: string | null; year: number; countries: string[] } | null>`.

- [ ] Failing tests: a plan link returns only the picked countries, never other `want` marks or visited ones; an empty plan and unknown codes are rejected with 400; a disabled token returns null; a map token is not a plan and the other way round.
- [ ] Picker starts with the person's Want to go checked. A country without a status picked here becomes `want`; existing statuses stay.
- [ ] Card: `My 2027 plan`, map framed on the picked countries, their names, `Where are you going?`. More than eight names end with `and N more`. Same formats, link and QR as the map card.

### Task 6: Friend path and the Two of us card

**Files:** Create `app/en/countries/c/[token]/page.tsx`, `components/countries/CompareScreen.tsx`, `app/api/v1/countries/compare/route.ts`; extend image route with the pair card.

- [ ] Failing tests: own link opens your own map; disabled link says `This map is no longer shared`; empty author map invites the friend to start; comparison is stored only after consent.
- [ ] Outside Telegram the page shows the author's map with `Open in Telegram`, and Open Graph uses the wide card. Always `noindex`.
- [ ] Plan link: the friend picks their own plan, then sees `You both want to go to` with the shared countries, or that there are none yet.
- [ ] Inside: author's map, mark yours, consent line `<Name> will see how your maps compare`, result, share the pair card.

### Task 7: Bot, guide links, counters

- [ ] **Needs Pavel:** attach the tracker to `@emigro_ebot` as a mini app in BotFather, for the direct link.
- [ ] `@emigro_ebot` `/start` offers the tracker beside the calendar, in English; `@emigro_chat_bot` gets a button to the same tracker.
- [ ] One guide link on the status sheet where an English Emigro guide exists.
- [ ] Events without country lists: open, first mark, five marks, share, arrive by link, compare, share again. Session replay tools must not record these pages.

### Task 8: Launch check

- [ ] iPhone, Android and Desktop Telegram; each row of the spec's link table end to end.
- [ ] Whole-branch code review, then `npm run deploy:check`.
- [ ] **Stop: ask Pavel before publishing.** Target: mid-January 2027.
