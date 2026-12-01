> Сырой вывод Sonnet (2026-12-01). Не проверен построчно; источник истины — ../portugal-satellite-audit-2026-12.md (статусы V/U/✗).

# Portugal satellite: internal-linking audit (2026-12-01, read-only)

Method: sequential crawl (0.3 s delay, browser UA) of 238 URLs (porto hub, all 224 sitemap URLs, www /ru/portugal*, 9 pillar guides), then a second pass over 174 link targets that were not in the sitemap (tags, legacy hosts, www guides/programs/stories) and a third pass over the 29 published-but-unlisted notes. Raw data: `crawl/p1.json`, `p2.json`, `p3.json`, scripts `crawl.py`, `an*.py` in the scratchpad. "In-content" = link inside `<main>`/`<article>` and not inside nav/header/footer. Image-only links have empty anchor text in my parser (alt not captured), so anchor stats exclude them.

Caveat: the live sitemap is volatile. My saved file had 224 URLs (60 notes, 5 tags, 124 calendar). A re-fetch an hour later had 245 (60 notes, 5 tags, 144 calendar): 31 new events, 10 dropped.

## 1. The 89 published vs 60 in sitemap: root cause (answered)

`fetchPublishedCommunityNotesFromDb` (lib/community-notes/queries.ts:118) does `.order("published_at", desc).limit(80)`. Every satellite surface (hub, sitemap, `generateStaticParams`, `getRelatedNotes`, tags) is built from this 80-row list. Then `buildSatelliteSitemapEntries` removes `ARCHIVE_SLUGS` (lib/community-notes/editorial-filter.ts:105).

89 published - 29 missing = 60 in sitemap. The 29 split into two groups.

**A. 24 archived slugs. All return 308 to a live target. This is correct behaviour.** No chain on porto. Legacy hosts add a hop (see section 2).

| Archived slug | Live status | 308 target |
|---|---|---|
| apostille-notaries-portugal-2027 | 308 | /notes/doverennost-i-zvonki-v-rf-iz-portugalii |
| greve-geral-portugal-aima-2026 | 308 | /notes/aima-agora-zapis-2026 |
| politicheskiy-krizis-ministr-neves-portugalia | 308 | /notes/aima-agora-zapis-2026 |
| aima-centro-aristides-de-sousa-mendes-porto-2026 | 308 | /notes/aima-agora-zapis-2026 |
| festivali-portugalii-2026-muzyka-porto-norte | 308 | /notes/turizm-vnutri-portugalii-norte-2026 |
| lisbon-metro-cais-sodre-closure-august-2026 | 308 | /notes/turizm-vnutri-portugalii-norte-2026 |
| pets-civil-protection-portugal-2026 | 308 | /notes/poterya-pitomtsa-portugaliya-gid-2026 |
| algarve-border-control-news-2026 | 308 | /notes/polet-bez-karty-vnzh-aima-portugalia |
| portugal-spain-border-control-proposal-2026 | 308 | /notes/polet-bez-karty-vnzh-aima-portugalia |
| portugal-justice-system-fines-2026 | 308 | /notes/platnye-dorogi-shtrafy-avariya-portugaliya-norte-2026 |
| banco-de-portugal-deposit-comparator-2026 | 308 | /notes/kak-otkryt-bankovskiy-schet-portugalia-2026 |
| iva-climatizacao-portugal-2026 | 308 | /notes/klimat-norte-zhara-vlazhnost-plesen-zima-2026 |
| pogodnye-preduprezhdeniya-portugalia-znoj | 308 | /notes/klimat-norte-zhara-vlazhnost-plesen-zima-2026 |
| portuguese-passport-ranking-2026 | 308 | www /ru/guides/vnj-portugaliya-d8-d7-grazhdanstvo-2026 |
| car-child-safety-rules-portugal-2026 | 308 | /notes/mashina-portugaliya-kupit-arenda-import-2026 |
| novye-pravila-bezopasnosti-avto-portugalia-2026 | 308 | /notes/mashina-portugaliya-kupit-arenda-import-2026 |
| free-museums-portugal-changes-2026 | 308 | /notes/lgoty-s-vnj-kulturnye-mesta-2026 |
| abono-prenatal-automatico-portugal-2026 | 308 | /notes/meditsina-norte-sns-chastnaya-stomatologiya-2026 |
| maternity-care-law-change-portugal-2026 | 308 | /notes/meditsina-norte-sns-chastnaya-stomatologiya-2026 |
| sns-registration-changes-2026 | 308 | /notes/meditsina-norte-sns-chastnaya-stomatologiya-2026 |
| ipoteka-portugal-stavki-rastut-2026 | 308 | /notes/kupit-kvartiru-portugaliya-norte-2026 |
| arrendamento-jovem-porto-2026 | 308 | /notes/arenda-dolgosrok-porto-braga-2026 |
| mercado-imobiliario-2026-impacto-arrendamento | 308 | /notes/arenda-dolgosrok-porto-braga-2026 |
| prodlenie-vnzh-portugaliya-aima-2026 | 308 | www /ru/guides/prodlenie-vnzh-portugaliya-aima-2026 (cross-host merge) |

**B. 5 live, indexable (200, `index, follow`, self-canonical), non-archived notes that fell off the 80-row window.** These are published 2026-07-03, a block of rows with the same `published_at` that spills over the limit. They are not in the sitemap, hub, tag pages or related blocks.

| Slug | Status | In-content inlinks | Note |
|---|---|---|---|
| termo-responsabilidade-podtverzhdenie-zhilya-2026 | 200 | 1 (arenda-lissabon-do-podpisi) | Core AIMA "proof of housing" guide. 5 curated EDITORIAL_PATHS entries (arenda-kvartiry-lisbon, arenda-lissabon, arenda-dolgosrok, aima-agora, prodlenie) point at it, and `getRelatedNotes` silently drops it because it is not in the 80 rows. |
| ciple-guide-2026 | 200 | 1 (put-santyago) | CIPLE/A2 guide; hub promotes CIPLE deck but not this guide |
| lgoty-s-vnj-kulturnye-mesta-2026 | 200 | 1 (turizm-vnutri) | Target of the free-museums 308, so equity flows to a page absent from the sitemap |
| poterya-pitomtsa-portugaliya-gid-2026 | 200 | 0 | Target of the pets-civil-protection 308. Zero inlinks, not in sitemap |
| poisk-mestnyh-uslug-portugaliya-2026 | 200 | 0 | True orphan |

The 24 archived slugs break down as 20 inside the 80 window and 4 outside, 80 + 9 = 89.

**Fix:** raise or remove the limit (or paginate), and sort by `published_at desc, id`. A stable sort matters because ties at 2026-07-03 make the cut arbitrary. Filter `ARCHIVE_SLUGS` in SQL. The 80-row cap is also used by `generateStaticParams`, so those pages are rendered on demand only.

## 2. Findings table (URL, issue, evidence, fix)

| URL / pattern | Issue | Evidence | Suggested fix |
|---|---|---|---|
| porto.emigro.online/ru/community | Every satellite page links to a URL that 301s to www | 214 links from 182 pages (footer/CTA "Все сообщества Emigro") resolve 301 to www.emigro.online/ru/community | Link directly to https://www.emigro.online/ru/community (or drop the porto rewrite). |
| porto.emigro.online/ru/privacy | Same | 34 links, 301 to www /ru/privacy | Link directly to www. |
| porto.emigro.online/llms | Linked 180 times as "llms.txt", while sitemap policy says /llms is not for crawl | 65+ in-content links. Status 200 | Fine for AI, but make it nofollow or move to footer. Low priority. |
| portugal.emigro.online (legacy host) | www guides link to the legacy host (it 301s to porto) | ~28 link occurrences (some counted twice by my parser) across 7 www guides: vnj-portugaliya-d8-d7, pervye-30-dnej, prodlenie-vnzh, portugaliya-vs-ispaniya, bank-i-iban-dlya-rossiyan, kuda-pereehat-iz-rossii, digital-nomad-vizy-evropy. Also 1 porto note: zapis-v-konsulstvo to portugal.emigro.online/notes/zamena-zagranpasporta. All 301 | Replace with https://porto.emigro.online/... in the guide sources. |
| portugal.emigro.online/notes/<archived> and www.emigro.online/satellite/portugal/notes/<archived> | 301 then 308 chain (2 hops) | greve-geral via either legacy host: 2 hops to /notes/aima-agora-zapis-2026. portugal.emigro.online/notes/nif... via http: 2 hops. Non-archived: 1 hop | Low risk. Add archived slugs to the legacy-host rule so it jumps straight to the final target. |
| www.emigro.online/satellite/portugal/... | Legacy path | Only reached by crawling manually (no links found). 301 to porto, 1 hop | No action. |
| http:// links | None found | 0 of ~9000 links. http://porto.emigro.online/ gives 308 to https | OK |
| porto /notes/prodlenie-vnzh-portugaliya-aima-2026 | Internal link to a redirect, cross-host | aima-agora-zapis-2026 links it 10 times (related block + body); each is a 308 to www pillar. EDITORIAL_PATHS contains it as a key and target | Replace with the www URL in EDITORIAL_PATHS (or give `NoteCard` an external-redirect map). |
| /notes/festivali-... (ARCHIVE) in EDITORIAL_PATHS | Curated related targets that are archived | kluby, narkotiki, turizm, lgoty list festivali-portugalii-2026-muzyka-porto-norte (308) | Remove from EDITORIAL_PATHS, replace with live notes. |
| porto /novostroyki/sravnit | noindex, no canonical, no hreflang, but linked | 14 in-content inlinks (every novostroyki page) | OK for noindex, but then nofollow the links. Add canonical anyway. |
| /tag/* (109 pages noindex) | Heavily linked noindex pages | 115 tag pages crawled: 5 indexable (гайд 35 notes, arenda 19, совет 9, новости 8, aima 8) and 110 noindex,follow. Every note links ~15-40 tag chips (1248 note to tag links in-content, avg ~13 per note page). Top linked noindex tags: matosinhos 75, bank 47, foz 47, nif 44, sns 44 | Limit chips on note pages to 3-5 relevant tags, link only to tags >= 8 notes (indexable). Equity is currently spent on pages that will not rank. |
| /tag/<anything> | Soft 404: arbitrary tag returns 200 | /tag/zzznotag gives 200, `noindex, follow`, 45 links, title "#zzznotag — Португалия" | Return `notFound()` when 0 notes (crawl trap, infinite URL space). |
| /tag/arenda vs /tag/аренда, /tag/school vs /tag/школа, /tag/transport vs /tag/транспорт, /tag/renda, /tag/arrendamento, /tag/caucao, /tag/fiador | Duplicate topical tags (Latin/Cyrillic variants) | Anchors "#аренда" go to /tag/arenda (74) and /tag/аренда (11). Tag nav shows "Школа (1)" and "Школа (3)" side by side | Merge aliases in hashtags.ts (map Cyrillic to canonical slug, 301 the variant). Merging would push several noindex tags past the 8-note threshold (arenda+аренда+renda+arrendamento). |
| Tag page weight | Tag pages are 90-307 KB HTML for 1-4 notes | /tag/sns: 4 notes, 92 KB, ~1.9 KB visible text outside the tag bar and cards. /tag/гайд 307 KB | Trim HashtagNav (full tag list on every tag page). |
| 81 of 115 tag pages list exactly 1 note | Thin | Distribution of notes per tag page: 1 note: 81; 2: 11; 3: 5; 4: 5; 5: 2; 7-10: 6; 0: 5 | Already noindex. Better to stop generating/linking them (`generateStaticParams` emits all). |
| 86 of 121 /calendar/<event> pages | Orphans (0 in-content inlinks) | /calendar links 37 events, /calendar/porto 34, /calendar/lisboa 5 (union 35 of 121). Other 86 (manual 41, agg 13, liga 13, hike 14, ...) only exist in sitemap | Add "ближайшие встречи" pagination/date-grouped listing or link "когда" week pages. Or accept that far-future events are sitemap-only. |
| /calendar/liga-* (22 football fixtures) | Thin, indexable | /calendar/liga-401885349: 343 characters of text in `<main>` ("Rio Ave — Vitória de Guimarães, 27 декабря..."), title ok, `index, follow` | Set noindex for `liga-` slugs or enrich. 22 of 121 event URLs (18%). |
| /calendar?when=..., ?tag=..., ?city=... | Facet URLs linked from the 3 calendar hubs | 87 distinct param URLs linked. Canonical points to the base page (/calendar?tag=social canonical /calendar; /calendar/porto?tag=hike canonical /calendar/porto), robots `index, follow` | Fine for equity, wasteful for crawl. Consider `noindex` or rel=nofollow on facets, or robots.txt disallow `?when=`. |
| /calendar event JSON hubs "в календарь" | `/calendar/<slug>/ics` download links in-content | 3 sampled: 200, 290 bytes. 121+ such links | Add rel="nofollow" (they are not pages). |
| Hub anchors | Hub shows only 10 of 60 notes | Hub in-content links: 10 notes, calendar x3, /ru/community, 1 pillar CTA. No all-notes index, no tag chips, no pagination | Add a "Все гайды" index grouped by topic. This is the single most valuable change. |
| 19 notes with no non-tag inlink | Reachable only via /tag/* listings | zero non-tag inlinks: arenda-braga-sever, arenda-kvartiry-braga-porto-guide, arenda-portugal-shum-i-kholod, arenda-recibos-irs, arenda-studenty-braga-guimaraes, beauty-services-braga-porto, braga-cultural-life-guide, digital-safety-and-scams, doverennost-i-zvonki-v-rf, estonia-russia-border-closure, how-to-rent-apartment-north-portugal, kindergarten-choice-braga-porto, pets-in-north-portugal-guide, public-transport-porto-braga-guide, short-term-space-rental-braga-porto, shum-remont-sosedi-portugal, studencheskiy-vnzh-portugal-mify-aima, tax-debt-portugal-what-to-know, turist-visa-portugal-dlya-rodstvennikov. 30 notes unreachable from hub within the content graph without passing through a tag page | Hub index + editorial paths for these slugs. |
| 9 notes with 0 note outlinks | No related block at all | estonia-russia-border, kindergarten-choice, beauty-services, pets-in-north-portugal, shum-remont, public-transport-porto-braga, braga-cultural-life, doverennost-i-zvonki, digital-safety-and-scams | `getRelatedNotes` fallback finds none because only 38 slugs are in EDITORIAL_PATHS and topic_tags overlap fails. Add curated paths. |
| /ru/portugal/programs | Does not exist | 404. (Not linked by anyone.) Programs live at /ru/portugal/programs/<id> (5 pages: d7-passive-income, d8-digital-nomad, family-reunification, golden-visa, student-visa-d4), all 200 | None, only noting the URL in the brief is wrong. |
| Canonical / hreflang | Clean | All 434 crawled HTML pages have a self-canonical (no trailing slash), 0 mismatches. Exception: /novostroyki/sravnit (no canonical, noindex). porto pages carry ru-RU, ru, x-default (all self). www /ru/portugal* carry ru, ru-RU, x-default, ru-PT. Guides carry ru, ru-RU, x-default. 0 non-self hreflang | OK. Optionally add ru-PT to porto for parity with www. |
| noindex pages in sitemap | None | 0 | OK |

## 3. Orphans and sitemap/link gaps

- **Sitemap notes with 0 in-content inlinks:** none. Minimum is 1 (7 notes have exactly 1: all from /tag/совет or /tag/новости pages, i.e. only the tag listing). Counting only non-tag sources, 19 notes have 0 (list above).
- **Orphans overall:** poterya-pitomtsa and poisk-mestnyh-uslug (not in sitemap, 0 inlinks). 86 calendar events (listed above).
- **/doma, /novostroyki:** only nav (header) plus sibling links; 1 /doma page has no in-content inlink (reached only from nav and /doma).
- **Linked but not in sitemap:** the 5 notes in section 1B (4 of them linked from 1 note each), /novostroyki/sravnit (noindex), /llms, /ru/community, /ru/privacy (redirects), 110 noindex tag pages, ~87 calendar facet URLs, calendar `/ics`.
- **In sitemap but not linked:** the 86 event pages. All 60 notes, 15 novostroyki, 18 doma and 5 tags are linked.

Inlink counts (in-content, notes, top and bottom): top nif-porto-kak-poluchit 21, zheltye-stranitsy 21, klimat-norte 21, arenda-dolgosrok 30, porto-vs-braga 23, pervyj-mesyac 32; bottom 1 for 7 notes (above) and 2-3 for the rest of the Braga/rent/AIMA-minor guides. Full list: `an.py` output.

## 4. Click depth from hub (in-content links + header nav)

The hub links 10 notes directly (depth 1). Structure beyond that is a daisy chain through EDITORIAL_PATHS ("Следующий полезный шаг", 3 links) and tag chips.

Excluding tag pages (what Google sees if tags are treated as noindex):

| Depth | Notes |
|---|---|
| 1 | 10 (nif, bank-2026, arenda-dolgosrok, arenda-lissabon, aima-agora, meditsina-sns, internet, zheltye-stranitsy, kluby, pervyj-mesyac) |
| 2 | 4 |
| 3 | 8 |
| 4 | 6 |
| 5 | 2 (zamena-voditelskih-prav, elektromobil-tesla) |
| unreachable | 30 |

Including tag pages every note is at depth <= 4 (43 at depth 3). So tags are currently the only path for 30 notes.

Core topic path check (hub, topic guide, related guide):

| Topic | Hub to guide | Related guide path | Verdict |
|---|---|---|---|
| AIMA / ВНЖ | aima-agora (1 click) | aima-agora to prodlenie (308 to www pillar), termo-responsabilidade (dropped by limit 80), nif | Related block degraded: 1 of 3 links is a redirect, 1 is silently missing. aima-reschedule, polet-bez-karty, residence-card-sent-abroad, studencheskiy-vnzh, turist-visa are only in tag pages (3 clicks via /tag/aima; 4+ without tag) |
| NIF | nif-porto (1) | to bank, arenda-dolgosrok, pervyj-mesyac | good. tax-debt, arenda-recibos-irs: tag only (3 via /tag/bank) |
| Bank | kak-otkryt-bankovskiy-schet-2026 (1) | to nif, arenda-lissabon, internet | good. Duplicate guide kak-otkryt-schet-v-banke-portugalia: 1 non-tag inlink, 3 clicks (via /tag/гайд) |
| Rent | arenda-dolgosrok (1), arenda-lissabon (1) | arenda-lissabon, termo (dropped), porto-vs-braga, kak-otkryt | 5 other rent guides (arenda-kvartiry-braga-porto-guide, arenda-braga-sever, how-to-rent..., arenda-studenty, arenda-portugal-shum, short-term-space) have 0 non-tag inlinks |
| SNS | meditsina-norte-sns (1) | to zheltye, pervyj-mesyac, porto-vs-braga | utente-sns-permanente and sns-utente-family-doctor: tag only, no contextual link from the meditsina hub guide |
| Schools | porto-vs-braga (2), mezhdunarodnye-shkoly (3) | loop between them | kindergarten-choice: tag only |
| Tax | no topic hub | nif only | tax-debt, arenda-recibos-irs unreachable without tags |
| Cars | mashina (4), platnye-dorogi (4) | mashina to zamena-prav, platnye, elektromobil | **> 3 clicks:** mashina 4, platnye-dorogi 4, zamena-voditelskih-prav 5, elektromobil-tesla 5. Hub has no cars link, only the nightclub/passport items |

Core guides more than 3 clicks from the hub (without tags): mashina-portugaliya (4), platnye-dorogi-shtrafy (4), zamena-voditelskih-prav (5), elektromobil-tesla (5), kupit-kvartiru-portugaliya-norte (4), porto-novostrojki-klastery (4), porto-rajony-arenda (4), gastronomiya-norte (4), lost-passport (4).

## 5. Anchor text

- Generic anchors in-content, internal links: **0** matches for "подробнее / читать / тут / здесь / далее". Related cards use the full note title, which is good.
- External generic anchors in notes/events: "Карта" 119, "Страница организатора" 65, "источник" 17 (calendar, doma/novostroyki sources). Acceptable (external), but not descriptive.
- URL-as-anchor (internal): "portugal.emigro.online" x10, "portugal.emigro.online/notes/aima-agora-zapis-2026" x2 (www guides, legacy host), "porto.emigro.online" x2, "Практика — porto.emigro.online" x2, "Все заметки на porto.emigro.online →" x2.
- Jargon anchors: "Pillar-гид ВНЖ 2026" (60 notes) and "D8/D7 pillar-гид" (60 notes). Two different anchors, one target, both with the word "pillar" that readers do not use. Replace with a descriptive anchor, e.g. "D8 и D7 в Португалии: доход, документы, сроки".
- Empty-text (image) links: notes 249, tag pages 234, www 108. Check that the images have alt (not measured).
- Duplicate anchor to different targets:

| Anchor | Targets | Problem |
|---|---|---|
| "#аренда" | /tag/arenda 74, /tag/аренда 11 | duplicate tag (Latin and Cyrillic) |
| "#школа" | /tag/school 26, /tag/школа 9 | same |
| "#транспорт" | /tag/транспорт 11, /tag/transport 3 | same |
| "Все сообщества Emigro" | porto /ru/community 181, www /ru/community 27 | porto variant is a redirect |
| "llms.txt" | porto /llms 180, www /llms.txt 6 | different files |
| "политикой конфиденциальности" | porto /ru/privacy 34, www 6 | redirect |
| "Первые 30 дней" | www pervye-30-dnej-v-* (5 countries) and porto pervyj-mesyac-portugaliya-checklist | the same anchor points to a satellite guide and a country-pillar |
| "pt vs es" | www grazhdanstvo-portugaliya-ispaniya and portugaliya-vs-ispaniya-vnj | two pillars with one anchor |
| "отдельный гайд" | grazhdanstvo-portugalii-golden-visa-ari / ukraintsy-belorusy-... | generic |
| "wizard", "смотреть коридор", "open", "коридор →" | many different country pages | multi-country CTA blocks, fine, but 'wizard'/'open' are non-descriptive |
| "[1]", "[2]", "[3]" | novostroyki source footnotes | non-descriptive but external-facing citations |

## 6. Cross-surface links

**Satellite sections to guides**

| Source | Links into notes/guides? | Evidence |
|---|---|---|
| /calendar/<event> (121 pages) | **No** | Only back to /calendar, /calendar?tag=..., /ics, Google Maps and the organiser. Zero links to any note, guide or www page (apart from sitewide nav). |
| /calendar, /calendar/porto, /calendar/lisboa | 1-3 | /calendar/porto links to nif-porto and /ru/portugal/wizard; no rent/bank/SNS links |
| /doma and /doma/<quarter> (19) | **No** | Links only to sibling /doma pages, /novostroyki, imovirtual/idealista sources and /ru/community. No link to rent/buy/NIF/bank/districts notes (kupit-kvartiru, arenda-*, porto-rajony, matosinhos-zhizn, pokupka-zemli, nif-porto) |
| /novostroyki and /novostroyki/<slug> (16) | **No** | Same: siblings and Imovirtual/Luximos sources. porto-novostrojki-klastery-community-2026 and kupit-kvartiru-portugaliya-norte-2026 are not linked |
| Reverse: notes to /doma, /novostroyki, /calendar | **No in-content links** | 0 in-content links from 60 notes. Only the global header nav. porto-novostrojki-klastery-community-2026, kupit-kvartiru, pokupka-zemli, arenda-dolgosrok, porto-rajony-arenda, matosinhos-zhizn have none |
| Hub to /doma, /novostroyki | nav only | hub in-content: only /calendar x3 |

**Satellite and www**

| Pair | Direction | Evidence |
|---|---|---|
| Satellite notes to pillar guides | Only **1 of 9 pillars** is linked: vnj-portugaliya-d8-d7-grazhdanstvo-2026 (60 notes + hub, via UTM CTA, 66 links). The other 8 have 0 links from satellite | d7-vs-digital-nomad, golden-visa-rozhdenie-rebenka, grazhdanstvo-golden-visa-ari, grazhdanstvo-portugaliya-ispaniya, pervye-30-dnej, portugaliya-vs-ispaniya, prodlenie-vnzh, registratsiya-kompanii: 0 satellite inlinks |
| Satellite to /ru/portugal, /wizard, /ru/assist, /ru/invest/portugal | yes, every page (header + CTA, UTM-tagged) | /ru/portugal 186 links, /ru/invest/portugal 93, /ru/assist 99 |
| /ru/portugal to satellite | 10 notes + porto homepage | /ru/portugal links nif, aima-agora, aima-residence-card, arenda-dolgosrok, meditsina-sns, arenda-kvartiry-lisbon, zheltye-stranitsy, klimat-norte, zamena-zagranpasporta, zapis-v-konsulstvo |
| /ru/portugal to pillar guides | **Only the 5 /programs/* pages** appear as guide-like links on /ru/portugal itself; /ru/portugal/digest and the programs pages link vnj-portugaliya-d8-d7 only. The other 8 get links only from other pillars and /ru/guides (cluster of 2-11 links) | registratsiya-kompanii-v-portugalii-2026: **0 inlinks in the crawled www set** (including /ru, /ru/guides, /ru/portugal*) |
| Pillars to satellite | 5 of 9 Portugal pillars link to the satellite (pervye-30-dnej, vnj-portugaliya-d8-d7, prodlenie-vnzh, portugaliya-vs-ispaniya, d7-vs-digital-nomad), nearly always via the **legacy host portugal.emigro.online** (all 301; d7-vs-digital-nomad uses porto directly). 4 have 0 (golden-visa-rozhdenie, grazhdanstvo-golden-visa-ari, grazhdanstvo-portugaliya-ispaniya, registratsiya-kompanii) | see section 2 |
| /ru/portugal/digest | links to porto only through nav and 1 "Практика в Португалии" box | digest links 0 specific notes |
| porto hub to pillars | 1 (D8/D7) | |
| UTM on internal links | 186 links to /ru/portugal carry `utm_*` | parameterised duplicates of internal URLs; canonical protects, but analytics only |

**Cannibalisation pairs (same query, two URLs)**

| Query | porto URL | www URL | Mitigation present |
|---|---|---|---|
| продление ВНЖ / запись AIMA | /notes/aima-agora-zapis-2026 ("AIMA Португалия: продление ВНЖ и запись на приём") | /ru/guides/prodlenie-vnzh-portugaliya-aima-2026 | Partial: prodlenie note was 308-merged to www, but aima-agora still targets "продление ВНЖ" in its title. Retitle to "Запись в AIMA" only |
| первый месяц / первые 30 дней / NIF | /notes/pervyj-mesyac-portugaliya-checklist | /ru/guides/pervye-30-dnej-v-portugalii-2026 (title tag "NIF Португалия 2027 — 30 дней для RU/BY") | None. Two checklists. Also competes with /notes/nif-porto-kak-poluchit-2026 on "NIF Португалия" |
| NIF | /notes/nif-porto-kak-poluchit-2026 | pervye-30-dnej (NIF in title) | None |
| банковский счёт | /notes/kak-otkryt-bankovskiy-schet-portugalia-2026 and /notes/kak-otkryt-schet-v-banke-portugalia | /ru/guides/bank-i-iban-dlya-rossiyan-v-evrope-2026, /ru/stories/portugal-bank-1-day | Intra-satellite duplicate (2 bank guides). Merge or 308 one |
| студенческий ВНЖ / D4 | /notes/studencheskiy-vnzh-portugal-mify-aima-2026 | /ru/portugal/programs/portugal-student-visa-d4 | None |
| D7 / D8 / digital nomad | porto only has a CTA | www has 3: vnj-portugaliya-d8-d7-grazhdanstvo, d7-vs-digital-nomad-visa-sravnenie, programs/portugal-d7-passive-income + programs/portugal-d8-digital-nomad | intra-www overlap, not satellite |
| гражданство | none on porto | grazhdanstvo-portugaliya-ispaniya vs grazhdanstvo-portugalii-golden-visa-ari vs golden-visa-rozhdenie-rebenka (all cross-linked within www) | www only |
| аренда (satellite internal) | arenda-dolgosrok-porto-braga, arenda-kvartiry-braga-porto-guide, arenda-braga-sever-portugalii, how-to-rent-apartment-north-portugal-2026, arenda-lissabon-do-podpisi, arenda-kvartiry-lisbon-pervyi-mesyac | /ru/stories/lisbon-rent-scam-12000 | 6 rent guides on one host, 4 with no hub or topic-hub linking. Consolidate |
| SIM | sim-card-portugal-guide-2026, sim-card-portugal-norte-guide-2026, vybor-internet-provaydera | none | 2 near-identical SIM guides |
| SNS | meditsina-norte-sns-chastnaya-stomatologiya, utente-sns-permanente-guia-norte, sns-utente-family-doctor-portugal | | 3 overlapping guides |
| покупка жилья | kupit-kvartiru-portugaliya-norte, porto-novostrojki-klastery, /novostroyki, /doma | /ru/invest/portugal | /novostroyki hub vs the "Новостройки Порту 2027" note |

## 7. Calendar (124 URLs in my sitemap copy)

- 121 events + /calendar + /calendar/porto + /calendar/lisboa = 124 (live sitemap an hour later: 144 events, 31 new, 10 dropped).
- Event slug prefixes in the sitemap: manual 45, agg 23 (meetup, luma, gancio, now eventbrite), liga 22 (football), trekkingroots 8, hikeland 7, geres 5, montanhas 5, geo2go 3, trekkin 3.
- **Past events are not in the sitemap.** Code: `upcomingCalendarUrls` keeps `start_at >= now - 6h`; `listPortugalEvents` window is now-6h to +45 days, limit 400. Earliest date in the sitemap file is 2026-12-02. No past-event URL was found among the 121.
- **What expired events return:** 200, `noindex, follow` (not 404/410). Evidence: `/calendar/manual-oporto-toastmasters-2026-11-30` is 200 with `<meta name="robots" content="noindex, follow">`. Non-existing slugs: 404. `getPortugalEvent` has no date filter, so rows are never removed from `outdoor_events`.
- **Index bloat risk:** moderate and mostly self-healing. Past events are noindex'ed once the 6 h grace passes. But (a) Google must re-crawl to see the noindex, with no internal links and removal from the sitemap, so stale events may stay indexed for weeks. (b) 10 gancio events disappeared from the sitemap between my two fetches while still `index, follow` and in the future (e.g. agg-gancio-8600, startDate 2026-12-05): inconsistent. (c) 22 football fixtures with ~340 characters of content are indexable. (d) Events beyond 45 days (hikeland/geo2go slugs in 2027) are indexable when requested but absent from sitemap.
- Suggested: return 410 (or 301 to /calendar/<city>) for events older than 7-14 days; noindex `liga-*`; keep the 6 h grace; add `lastmod` to event sitemap entries (calendar entries have none); ensure sitemap and robots logic share one predicate.

## 8. Tag pages

- 115 tag URLs crawled (all those linked from notes). Distribution of notes per tag page: 1 note 81, 2 notes 11, 3-4 notes 10, 5-10 notes 8, 0 notes 5.
- Indexable and in sitemap (>= 8 notes): гайд 35, arenda 19, совет 9, новости 8, aima 8. The remaining ~110 are `noindex, follow` and not in the sitemap. That gate works.
- What is on a tag page: tag nav (all tags), "N материалов", note cards with excerpt. Text outside nav ~1.9 KB for a 4-note tag. HTML 90-307 KB.
- Thin: 81 single-note tag pages. Duplicates: Latin/Cyrillic pairs (arenda/аренда, school/школа, transport/транспорт, nif vs "налог"). Thinness is also created by tag fragmentation: arenda+аренда+renda+arrendamento+caucao+fiador would be one strong page.
- /tag/aima (8 notes) is indexable but `aima` notes exist more (aima-reschedule, polet-bez-karty, ...), so tag counts are driven by hashtag hygiene, not by content.
- /tag/<random> returns 200 noindex (soft 404).

## Prioritised fix list

P0 (do first, small code changes)
1. Remove/raise `.limit(80)` in `fetchPublishedCommunityNotesFromDb`, order by `published_at desc, id`, paginate. Restores 5 notes (termo-responsabilidade, ciple-guide, lgoty, poterya-pitomtsa, poisk-mestnyh-uslug) to sitemap, hub, related blocks.
2. Build an indexable "Все гайды" page (grouped by AIMA, NIF, bank, rent, SNS, schools, tax, cars, life) linked from the hub header and hub body. Hub shows 10 of 60 notes today and 30 notes are unreachable without tags.
3. Fix links to redirects: `porto /ru/community` and `/ru/privacy` (248 links) to www; `/notes/prodlenie-vnzh...` in aima-agora related block to the www pillar; drop archived `festivali-...` from EDITORIAL_PATHS.
4. Replace `portugal.emigro.online` in 7 www guides (~28 links) with the porto URLs.

P1
5. Link satellite to the other 8 Portugal pillars: topic-specific CTAs (pervyj-mesyac to pervye-30-dnej; AIMA notes to prodlenie-vnzh; citizenship/golden visa notes to the 3 citizenship pillars; registratsiya-kompanii from nif/zheltye-stranitsy). Rename anchor "Pillar-гид ВНЖ 2026" to a descriptive phrase.
6. Link /ru/portugal and /digest to all 9 pillars (today only to /programs/*; registratsiya-kompanii has 0 inlinks from crawled www).
7. Cross-link property surfaces: add a "Читайте также" block on /doma, /novostroyki, their detail pages (to kupit-kvartiru, arenda-dolgosrok, porto-rajony, matosinhos-zhizn, pokupka-zemli, nif) and put contextual links from those 6 notes back to /doma and /novostroyki. Add 2-3 guide links (nif, bank, arenda, first-month) to the calendar event template and /calendar hubs.
8. Merge/301 duplicate guides: bank (2), SIM (2), SNS (3), rent (6 to 2-3), and retitle aima-agora to avoid the "продление ВНЖ" query shared with the www pillar; decide the winner for pervyj-mesyac vs pervye-30-dnej (canonical or 308 across hosts as was done for prodlenie).
9. Tag hygiene: alias Latin/Cyrillic duplicates, show max 3-5 chips per note linking only to indexable tags, 404 on empty tags, stop `generateStaticParams` for 1-note tags.
10. Add curated EDITORIAL_PATHS (or better topical fallback) for the 9 notes with zero related links and for the 19 tag-only notes (rent cluster, SNS cluster, kindergarten, tax-debt, studencheskiy-vnzh). Add cars shortcuts so mashina/platnye-dorogi/zamena-prav/elektromobil are <= 2 clicks from the hub.

P2
11. Calendar: noindex `liga-*`; 410 or 301 past events after 7-14 days; add lastmod; list more than the nearest 35 events (date pages) so 86 orphan events get inlinks; nofollow `/ics` and facet links (`?when=`, `?tag=`, `?city=`).
12. Legacy hosts: make archived slugs 301/308 in one hop on portugal.emigro.online and www/satellite/portugal.
13. Add canonical + hreflang to /novostroyki/sravnit; consider ru-PT hreflang on porto for parity with www; strip UTMs from internal links where analytics does not need them.
14. Slim HashtagNav on tag pages (90-307 KB for 1-4 notes).
