> Сырой вывод Sonnet (2026-12-01). Не проверен построчно; источник истины — ../portugal-satellite-audit-2026-12.md (статусы V/U/✗).

# SERP and competitor research: Emigro Portugal satellite (2026-12-01)

## 0. Method and limits (read first)
- Tool: WebSearch (US-region search API, returns ~10-17 ordered links per query). This is NOT a true google.ru / ru-RU SERP. Order is indicative; no personalization, no exact positions. "Position" for Emigro below = presence/absence in that list, and a 2nd probe restricted to emigro domains.
- Yandex: automated access hit SmartCaptcha ("requests look automated"). Not bypassed. No Yandex data. Wordstat / Google Trends not attempted (login/JS), so demand is judged qualitatively, not by volume.
- Page profiles come from WebFetch of single pages; length is approximate.
- Host finding: Google-indexed Emigro satellite URLs still appear on `portugal.emigro.online/notes/...`; that host 301/308-redirects to `porto.emigro.online/notes/...` (checked with curl). Old host still in the index = migration not yet consolidated. Also a slug the index knows (`smena-adresa-nif-financas-2026`) now redirects (308) to `prodlenie-vnzh-portugaliya-aima-2026`.
- Emigro did NOT appear in any of the 17 core + ~12 long-tail unrestricted queries. It surfaced only when I added "emigro.online" or restricted to our domains. So effectively position = not in top ~10-17 for everything tested.

## 1. Who actually ranks (recurring domains)
| Domain | Type | Seen on |
|---|---|---|
| anchorless.io/ru | relocation agency blog + product pages, 17 languages | AIMA appointment, NIF, D7, D8, CRUE, IRS, Porta 65, schools, utilities, Braga, driving licence, CIPLE-adjacent |
| immigrantinvest.com / imin-portugal.com | investor agency, huge blog | ВНЖ, D7, D8, NIF, IFICI, banks, Golden Visa, cost of living, Porto life, schools, citizenship |
| parallax.company | agency, ~65-70 PT articles | ВНЖ 2026, D7, NIF, taxes/NHR, cost of living, driving licence, kids, Golden Visa |
| wiki.private.law | law-firm "wiki" (Family Office) | D8, IFICI, banks, Golden Visa |
| migrun.tech | agency + Telegram-sourced FAQ | NIF, AIMA FAQ, banks |
| mcs.pt/ru | Madeira law/consulting | D7, NIF, citizenship, Golden Visa, IFICI |
| international.expert, visasam.ru, ybcase.com, astons.com, prian.ru, homesoverseas.ru, iworld.com, passportivity.com | agencies / property portals | ВНЖ, D8, citizenship, Golden Visa |
| gov.pt / eportugal / aima.gov.pt / portaldasfinancas / seg-social.pt | official | every procedural long-tail (utente, NISS, representante fiscal, modelo 4, Porta 65, PLA, driving licence) |
| t-j.ru, vc.ru, dou.ua | story/community | "переезд в Порту отзывы", kindergarten Lisbon (vc.ru 2022-ish) |
| theportugalnews.com/ru, idealista.pt (en/ru), portugal-resident, portugalist.com | news/expat | citizenship law, cost of living, CIPLE, diploma |
| ru.flatio.com | listings | "аренда квартиры Порту" (all 10 results = Flatio listings) |
| languagecourse.net, world-schools.com, expat.com | aggregators | schools, language courses |
| tgstat.ru / telemetr.me / telegramadsarchive | Telegram catalogues | Telegram-community queries |
| YouTube | did not surface in this tool (not measurable) | - |

Takeaway: head terms (visas, citizenship, Golden Visa, NIF, D7/D8) = 100% agency/law-firm pages with sales CTAs. Procedural long-tail (NISS, atestado, CRUE, utente, driving licence) = official PT pages + one or two anchorless/goveasy pages; very little Russian-language independent content.

## 2. Per-query table
Opportunity: H/M/L. "Target URL" = existing Emigro page that should own the query (main site www.emigro.online or satellite porto.emigro.online/notes/...), or MISSING.

| # | Query | Who wins / format | Weakness of top 3 | Emigro position | Opp. | Target URL |
|---|---|---|---|---|---|---|
| 1 | ВНЖ Португалии 2026 | immigrantinvest (x2), iworld, relocate-legal, visasam, parallax `/blog/portugal/vnzh-2026` (updated 6 Nov 2026, 22 min, 20 FAQ, AIMA-by-city table) | pure sales, immigrantinvest contradictory (7 d/yr vs 14 d/2 yr), stale numbers (D7 820/870/920 conflicting) | not in top 17; www.emigro.online/ru/portugal found only on brand probe | M (very competitive) | www.emigro.online/ru/portugal (+ /ru/portugal/digest) |
| 2 | D7 виза Португалия / пассивный доход | immigrantinvest, mcs.pt, passportivity (updated 9 Apr 2026), anchorless, visateka, parallax | conflicting thresholds (820/870/920), agency CTAs, no PT-local reality | none | M | www.emigro.online/ru/portugal/programs/portugal-d7-passive-income |
| 3 | D8 Португалия цифровой кочевник | iworld, immigrantinvest, anchorless, ybcase, mircare, wiki.private.law (law cited, 4-5k words) | threshold errors (3480 vs 3680), family-reunification tightening glossed | none | M | www.emigro.online/ru/portugal/programs/portugal-d8-digital-nomad |
| 4 | NIF Португалия как получить | immigrantinvest, ybcase, migrun, mcs, astons, anchorless, parallax "nif-samostoyatelno", official Finanças | all upsell NIF-by-proxy (€89-120); contradiction on representative need; no Porto-specific (Loja do Cidadão, Finanças office) | not in top 13; satellite has `nif-porto-kak-poluchit-2026` (only surfaces on "Порту" probe) | **H** (local + honest "do it yourself") | porto.emigro.online/notes/nif-porto-kak-poluchit-2026 |
| 5 | AIMA продление ВНЖ | parallax `/prochee/prodlenie-vnzh/`, theportugalnews (Apr 2026 certificate valid 60 d), RU-domain noise (kontur, mos.ru: wrong country) | SERP polluted by Russian-residency pages; agency top | not in top 11; main guide `prodlenie-vnzh-portugaliya-aima-2026` appears on probe | **H** | www.emigro.online/ru/guides/prodlenie-vnzh-portugaliya-aima-2026 + porto note prodlenie-vnzh-portugaliya-aima-2026 |
| 6 | AIMA запись | anchorless x3 (appointment, need-to-know, permit), aima.gov.pt PDFs, migrun FAQ (Mar 2025, no update date) | phishing warning only on one; Telegram-sourced claims; no "what changed after contactenos form" | none | **H** | porto.emigro.online/notes/aima-agora-zapis-2026 (+ aima-reschedule, greve-geral) |
| 7 | аренда квартиры Порту / Лиссабон | ru.flatio.com listings (10/10) | listings only, no guide | none | M (commercial intent mixed) | porto.emigro.online/notes/arenda-dolgosrok-porto-braga-2026, how-to-rent-apartment-north-portugal-2026, arenda-lissabon-do-podpisi |
| 8 | школы Португалия / международные школы Порту | immigrantinvest, world-schools.com, anchorless, expat.com | generic Portugal, few Porto specifics (CLIP, OBS, Lycée) | none | M-H | porto.emigro.online/notes/mezhdunarodnye-shkoly-portugaliya-2026, porto-vs-braga-semya-mezhdunarodnaya-shkola-2026 |
| 9 | медицина Португалия SNS / utente | gov.pt (x6), eurodicas, goveasy, portugalist, Porto municipality PDF | all PT/EN; no strong RU result | none | **H** (RU gap) | porto.emigro.online/notes/sns-utente-family-doctor-portugal, utente-sns-permanente-guia-norte, sns-registration-changes-2026, meditsina-norte-... |
| 10 | налоги Португалия IRS / NHR / IFICI | immigrantinvest, parallax, wiki.private.law, ybcase, anchorless, KPMG | IFICI pitched as sales hook; no "ordinary freelancer D7/D8 first-year IRS" walkthrough | none | **H** | MISSING (only arenda-recibos-irs, tax-debt notes) |
| 11 | обмен прав Португалия | parallax, anchorless, prian (wrong: says 6 mo, contradicts gov.pt), gov.pt | prian contradicts official; no step-by-step IMT with Porto office | none | M-H | porto.emigro.online/notes/zamena-voditelskih-prav-portugaliya-2026 |
| 12 | открыть счёт в банке Португалии нерезиденту | migrun, anchorless, visitworld, immigrantinvest, wiki.private.law | refusal stories absent; non-resident angle mostly proxy-sale | not in top 9; our pages found only on probe | M-H | porto.emigro.online/notes/kak-otkryt-bankovskiy-schet-portugalia-2026 (+ 2 duplicate/overlapping notes, see section 5) |
| 13 | жизнь в Порту / переезд в Порту отзывы | t-j.ru (x2, 2023, 29k views, 109 comments), imin-portugal, expat.com, dou.ua | stories from 2019-2023; no current numbers | none | **H** | MISSING as a pillar ("Жизнь в Порту 2027: цифры, районы, минусы"); partial: porto-rajony-arenda-shkoly-parki-sport-2026, regiony-portugalii-ekspaty-klimat-tseny-2026 |
| 14 | гражданство Португалии 2026 новый закон | immigrantinvest (x3), prian (x3), theportugalnews/ru, astons, passportivity, mcs, homesoverseas | dates conflict (signed 3 May vs published 18 May, in force 19 May); some still say "not adopted" | none | **H** | MISSING (only portuguese-passport-ranking-2026, ciple-guide-2026) |
| 15 | Golden Visa Португалия 2026 | visitworld, mcs, parallax, immigrantinvest, getgoldenvisa, portugal.com | pure sales | none | L (competitive, off-product) | www.emigro.online/ru/portugal/programs/portugal-golden-visa |
| 16 | стоимость жизни в Португалии 2026 | parallax, homesoverseas, idealista.pt (en), euroweeklynews, immigrantinvest | national averages, sales-tinted; no Porto/Braga basket | none | **H** | MISSING (partial: regiony-portugalii-ekspaty-klimat-tseny-2026) |
| 17 | Порту или Лиссабон / Брага | anchorless Braga, visitworld, relocatefrom.ru, mazurly, study-abroad | shallow compare, no tables with rent, commute | none | **H** | porto.emigro.online/notes/regiony-portugalii-ekspaty-klimat-tseny-2026, porto-vs-braga-semya-mezhdunarodnaya-shkola-2026 (needs dedicated "Порту vs Лиссабон" page) |

## 3. Long-tail probes (weak/forum/official-only results)
| Query | Top results | Weakness | Emigro | Opp. | Target |
|---|---|---|---|---|---|
| representante fiscal NIF | gov.pt, portaldasfinancas, theportugalnews | PT/EN only; official sources contradict each other (mandatory vs optional); no RU | partial: NIF note | **H** | nif-porto-kak-poluchit-2026 (add section) or new |
| termo de responsabilidade AIMA | aima.gov.pt Modelo 4, dnbrasil, eurodicas | zero RU in results; notarised signature rule since 4 Nov 2024 | has `termo-responsabilidade-podtverzhdenie-zhilya-2026` | **H** (we likely own it) | existing |
| CIPLE A2 | portugalist, practiceportuguese, portugal.com, languagecourse | EN; price 79 vs 95 | has `ciple-guide-2026` | M | existing |
| IRS Jovem для иностранцев | PwC, legal500, dnbrasil, anchorless EN | Russian near-empty; age 35, 10 yrs, no NHR/IFICI | none | **H** | MISSING |
| Porta 65 | eportugal, rfm.pt, anchorless /ru/portugal/porta-65-jovem | one RU page (anchorless); income/windows (Apr, May, Sep, Dec) | none | M-H | MISSING |
| детский сад Порту | theportugalnews ru (2022), passportivity, parallax, vc.ru (Lisbon, old) | no Porto; free creche rule (Creche Feliz) under-explained | has kindergarten-choice-braga-porto-2026 | H | existing |
| вывоз/сортировка мусора Порту | nothing relevant (RU domains only) | **empty SERP** | none | M (low volume, zero competition) | MISSING |
| atestado de residência | deco, e-konomista, idealista PT, goveasy | PT only; RU absent | none | **H** | MISSING |
| NISS | gov.pt (14 Sep 2026: foreigners can request NISS online), seg-social, deco | RU absent; contract-required debate | none | **H** | MISSING |
| CRUE (EU family) | anchorless, gov.pt, europa.eu | one RU page (anchorless) | none | M-H | MISSING |
| IRS annual filing (first year) | anchorless blog, gov.pt, AT newsletters | no first-year resident walkthrough in RU | none | **H** | MISSING |
| признание диплома | idealista RU (2018!), ep-advisory, unipage | 2018 article on top | none | M-H | MISSING |
| курсы португальского / PLA | languagecourse, AIMA PLA page, theportugalnews | no Porto PLA list in RU | none | M-H | MISSING |
| договор EDP/электричество/газ/вода | gov.pt, anchorless, citiesinsider | water absent; RU generic | none (internet note exists) | M-H | MISSING |
| Telegram-чаты Порту | tgstat/telemetr/samokatus catalog pages | no curated city list | zheltye-stranitsy note | M | partial |

## 4. Competitor profiles (6)
1. **anchorless.io (/ru)**: Strongest overall. 17 languages, Portugal+Spain+Italy. Covers D1-D9, NIF, NISS, CRUE, IRS, Porta 65, utilities, bank, IFICI, AIMA. Article updated 24 Nov 2026 (~2.5-3k words, 6-8 tables, question-H2s, closing checklist). Free tools (tax simulator, Schengen, mortgage). Author named (content manager), AIMA FAQ cited unlinked. CTA heavy (EUR259 document review, NIF/NISS/bank/IRS services). Weak: sales-led, anecdotal office reports, inconsistent dates, no Porto specificity, no video.
2. **parallax.company**: ~65-70 PT articles, update 6 Nov 2026, 22-min read, 16-section TOC, 20 FAQ, 3 tables (AIMA times by city, BLS fees), law numbers (Lei Org. 1/2026, DL 85-B/2025), chat-group quotes. Founder byline. Heavy sales, "client experience" unverifiable.
3. **immigrantinvest / imin-portugal**: Broadest funnel, fact-check bylines (3 reviewers), tables, 0/11 doc checklist, 14 FAQ, video, 9 mostly official links. Weak: internal contradictions (7 d vs 14 d/2 yr), stale fund deadlines, mismatched citations, ad-like.
4. **wiki.private.law (Family Office)**: Lawyer byline, updated 18 Oct 2026, 4-4.5k words, statute cites (Lei 23/2007, 61/2025, 62/2026, CC ruling 366/2026). Best legal depth. No tables, narrow Portugal coverage, Telegram CTA.
5. **migrun.tech**: AIMA FAQ built from Telegram channels; 19 Mar 2025, no update date; paid consult EUR40/70; unofficial claims (75-80% stat). Weak, stale.
6. **t-j.ru (T-Zh)**: Personal Porto story Jan 2023, 29k views, 109 comments, cost tables. Wins the "отзывы" intent on trust/human voice; outdated (2022 prices, SEF).
7. **ru.flatio.com**: owns "аренда Порту" via listings. Not content competitor.
8. **Official gov.pt/AIMA/Finanças/Seg-Social**: own every procedural long-tail; PT/EN only. A faithful, dated RU translation with screenshots is the cheapest win.
(Not fetched/unverified: vc.ru and dzen. vc.ru only seen once (Lisbon kindergarten). Telegram mirrors only as tgstat catalogue pages.)

Beatable weaknesses (shared): no Porto/Norte local layer; conflicting thresholds with no primary source link; no "last verified" date; sales CTA on every paragraph; stale 2022-23 stories on emotional queries; Russian pages copy-pasted from English.

## 5. Our own coverage vs gaps (verified against pt_notes.json slugs + sitemap)
Sitemap: 224 URLs (124 calendar, 15 novostroyki, ~18 doma, ~70 notes, tag pages); `pt_notes.json` = 89 notes. Notes cover AIMA (agora-zapis, reschedule, strike, renewal, card sent abroad, no-card flight, centre in Porto, termo), NIF, SNS/utente (3), bank (3), rent (~9), schools, kindergarten, SIM/internet, driving licence swap, CIPLE, apostille, consulate, passport, cars/tolls, regions/cities, lifestyle/events.

### Content gaps (no page; slug search negative)
| # | Topic | Demand signal | Competition | Priority |
|---|---|---|---|---|
| 1 | NISS / Segurança Social для иностранца (online since 14 Sep 2026 per gov.pt) | needed for creche, work, benefits | RU: nearly none | **P1** |
| 2 | IRS: первая декларация нового резидента (Apr 1-Jun 30, Anexo J, Chave Móvel, deadline in 4 months) | seasonal peak Mar-Jun | anchorless only | **P1** (publish by Feb) |
| 3 | Гражданство Португалии 2026: закон 1/2026, 10 лет, переходный период, CIPLE+тест | very high | agencies, conflicting dates | **P1** |
| 4 | Atestado de residência (Junta de Freguesia): what, cost 0-5 EUR, 1-3 days, vs certificado fiscal | AIMA renewal address proof | RU none | **P1** |
| 5 | Стоимость жизни Порту/Braga 2027 (basket table) | very high | national figures only | **P1** |
| 6 | Жизнь в Порту: pillar "отзывы 2027" (pros/cons, numbers) | high, T-Zh 2023 on top | stale | **P1** |
| 7 | Порту vs Лиссабон (and vs Braga) with rent/commute/jobs tables | high | shallow | P1 |
| 8 | IFICI / NHR для обычного релоканта (who actually qualifies) | high | sales | P2 |
| 9 | IRS Jovem для иностранцев (age 35, 10 yrs, exclusions) | niche, real | RU none | P2 |
| 10 | CRUE для членов семьи гражданина ЕС (CRUE vs Cartão de residência familiar) | med | one RU page | P2 |
| 11 | Работа и поиск работы в Порту (no job-seeker visa yet per MNE; D3/Blue Card thresholds) | high | agencies | P2 |
| 12 | Признание диплома (ENIC/NARIC, Lisbon; 2018 article on top) | med | stale | P2 |
| 13 | Курсы португальского: PLA бесплатные, частные школы Порту, цены | med-high | no Porto list | P2 |
| 14 | Электричество/газ/вода: договор, потенция, ERSE comparator, CERTIEL | med | thin | P2 |
| 15 | Porta 65 Jovem (windows Apr/May/Sep/Dec) | med | one RU page | P3 |
| 16 | Мусор/ecopontos Porto (Lipor) | low, zero competition | none | P3 |
| 17 | Representante fiscal (when needed, cost EUR150-400/yr, official contradictions) | med | PT/EN | P2 (can be section in NIF note) |
| 18 | Страхование здоровья (private, dental) as comparison table | med | partial in meditsina note | P3 |
| 19 | Покупка/регистрация авто exists; IUC/IPO inspection missing | low-med | - | P3 |
| 20 | Пенсии/pension, taxes on foreign pension, double-tax treaty RU-PT | med | - | P3 |

### Cleanup / SEO hygiene (found while probing)
- Old host `portugal.emigro.online` still indexed (redirects fine). Ensure canonical = porto.emigro.online and request recrawl/sitemap resubmit.
- Overlapping notes that cannibalise "счёт в банке Португалии": `kak-otkryt-schet-v-banke-portugalia`, `kak-otkryt-bankovskiy-schet-portugalia-2026`, `otkrytie-scheta-kreditnaya-karta-portugaliya-2026` (indexed on old host, not in current note list). Same for NIF (`nif-porto-kak-poluchit-2026` vs smena-adresa merged into renewal), SIM (`sim-card-portugal-guide-2026` vs `sim-card-portugal-norte-guide-2026`), SNS (3-4 notes), AIMA (`aima-agora-zapis-2026` vs `prodlenie-vnzh-...` vs main-site guide), schools, rent. Pick one canonical per query, internal-link the rest.
- Titles with "2027" (e.g. "SIM-карта... 2027", "Матосиньюш 2027") vs query "2026": today is 1 Dec 2026, so both years will be searched until ~Feb; keep "2026" in title of evergreen procedure notes through Q1, add "2027" in H1/description.
- Many notes are news-style (strikes, border control, metro closure, ranking). They don't match evergreen demand queries; keep for freshness/topical authority, but they are not the traffic engine.
- Main-site pages (`/ru/portugal/programs/*`) are the only Emigro pages Google associates with head queries; satellite pages are not visible for head terms.

## 6. Which formats win here
1. Agency "complete guide 2026" with TOC, 10-22 min, 6-8 tables, 14-20 FAQ, legal cites; refreshed monthly (anchorless 24 Nov, parallax 6 Nov, wiki 18 Oct). Visible date matters.
2. Official-source translations/explainers for procedural long-tail (NISS, atestado, CRUE, Modelo 4).
3. First-person story with cost tables + comments (T-Zh) for "отзывы"/"жизнь в".
4. Listings (Flatio) for rental.
5. Aggregators (languagecourse, world-schools) for schools/courses.
Not visible: calculators on article pages (only anchorless footer tools), comparison tools, per-city local data, video (only immigrantinvest).

## 7. What the best Russian-language Portugal resource would need (nobody has it)
1. A "last verified: date + primary source link (Diário da República/AIMA/gov.pt) + who verified" stamp on every claim, with change-log. Competitors contradict themselves (D7 820/870/920; D8 3480/3680; Golden Visa 7 vs 14 days; citizenship dates).
2. Local layer (Porto/Norte): which Finanças, Loja do Cidadão, AIMA Porto centre, Junta, centros de saúde, schools, with addresses/hours/queue reality. Nobody has this for Porto in RU.
3. Honest cost: DIY vs proxy price comparison for NIF/NISS/bank, with fee tables (AIMA fees from 1 Mar 2026, DUC). Remove the sales tone; disclose paid services separately.
4. Interactive tools: D7/D8 income threshold calculator tied to RMMG (920), first-year IRS estimator (resident vs not, IRS Jovem, IFICI check), cost-of-living basket for Porto/Braga/Lisboa, "which AIMA channel for my case" decision tree, document checklists printable as PDF.
5. Timeline trackers: AIMA appointment/renewal waves (Portal das Renovações by expiry month), certificate validity (60 days renewing), BLS slot status, with reader-reported dates (aggregated, not Telegram rumours).
6. Scam/safety layer (fake aima-gov.com domains, rental scams), already partly ours.
7. Life-stage journeys: first 30/90/365 days checklist merging NIF -> NISS -> utente -> bank -> IRS -> renewal -> CIPLE -> citizenship under the new 10-year law; family variants (CRUE, reunification, kids' school/creche).
8. Named experts and real residents (author bio, photo), plus a corrections link and a "I applied in Porto on [date], outcome" reader report form.
9. Freshness: monthly update cadence for the 10 pillar pages and a visible "what changed this month" digest.

## 8. Recommended next 10 pages (ranked by opportunity x ease)
1. NISS для иностранца (online since Sep 2026)
2. IRS первая декларация 2026-2027 (before Mar)
3. Гражданство Португалии 2026: что изменилось и что делать (10 лет, CIPLE, transition)
4. Atestado de residência
5. Стоимость жизни в Порту 2027 (table, rent from our own listings)
6. Жизнь в Порту: плюсы/минусы 2027 (pillar, with reader quotes)
7. Порту vs Лиссабон vs Брага (tables)
8. IFICI/NHR: кому реально подходит
9. Работа и диплом в Порту (job-seeker visa status, ENIC)
10. Курсы португальского и PLA в Порту
Plus: consolidate bank/NIF/SIM duplicates and fix host canonicalisation before publishing new pages.
