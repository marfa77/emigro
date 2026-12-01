> Сырой вывод Sonnet (2026-12-01). Не проверен построчно; источник истины — ../portugal-satellite-audit-2026-12.md (статусы V/U/✗).

# Content audit D — culture/news notes + Portugal pillar guides (audited 2026-12-01, read-only)

No hand-guide TS files exist for any of the 11 group-D slugs, so the exported notes are what renders. "UNVERIFIED" means I could not open the primary source or the source would not render text.

Primary sources I actually read:
- Lei Orgânica 1/2026 (DR 1.ª série n.º 95, 18-05-2026), full text via files.diariodarepublica.pt PDF, saved locally. In force the day after publication, i.e. 19-05-2026.
- AIMA fee table "Tabela de taxas" (aima.gov.pt PDF).
- Justiça.gov.pt Empresa na Hora page (updated 23.11.2026) and the justica.gov.pt nationality notice.
- portugal.gov.pt museum regime page (gc24).
Everything else comes from web search summaries (law-firm and press pages). Those are secondary.

Key external facts established:
- RMMG 2026 = €920 (Decreto-Lei 139/2025, DR 29-12-2025).
- RMMG 2027 = €970. Reported in the OE2027 proposal of 8 Oct 2026 and the Concertação Social deal (+€50 a year, €1 020 in 2028). Effective 1 Jan 2027, but the decree is not yet published (UNVERIFIED as final).
- Nationality: Lei Orgânica 1/2026, art. 6.º/1 b): 7 years (CPLP and EU) or 10 years (everyone else).
- Art. 15.º/3: years are summed, "seguidos ou interpolados", inside a window of 9 years (CPLP/EU) or 12 years (others).
- Art. 15.º/4 (the 2024 rule counting time from the application) is revoked.
- Art. 7.º/2: procedures "pendentes à data da entrada em vigor" stay under the old Lei 37/81.
- Lei 55/2023 (in force 1 Oct 2023) is the second amendment to Lei 30/2000 and also amends DL 15/93.

---

## PART 1 — Group D notes (11)

Columns: slug | topic | target query | freshness | title+meta | cannibalises | thin | Nota | worst severity

| slug | topic | likely query | freshness | title/meta | cannibalises | thin | Nota | sev |
|---|---|---|---|---|---|---|---|---|
| braga-cultural-life-guide | where to find events in Braga | «афиша Браги», «чем заняться в Браге» | stale; stray expired news pasted in (Oct 10 job fair, clock change) | seo_title ends mid-phrase "…воркшопы в" (truncated); desc 163 chars | none close | y (generic, no named venues or dates) | n | P2 |
| festivali-portugalii-2026-muzyka-porto-norte | festival calendar May–Sep 2026 | «фестивали Португалии 2027», «Primavera Sound Porto 2027 даты» | WRONG YEAR: whole table is past (today 2026-12-01); 2027 dates exist | title "2026 — Porto" is now a dead query | turizm-vnutri, kluby (light) | n | n | P1 |
| free-museums-portugal-changes-2026 | free museums for residents, possible change | «бесплатные музеи Португалия резиденты» | stale and factually wrong (I-1) | title "отмена льгот в 2026?"; desc ends with "…" | lgoty-s-vnj-kulturnye-mesta-2026 (same topic) | y (single news item) | n | P0 |
| gastronomiya-norte-porto-braga-restorany-2026 | Norte food and restaurants | «что попробовать в Порту», «francesinha где» | mostly evergreen; prices "2026"; Michelin status unverified | seo_title says "2027" but body is 2026 | none | n | n | P2 |
| kluby-portugalii-tehno-underground-2026 | techno clubs, queer/fetish nights | «клубы Лиссабона техно», «ночная жизнь Порту» | "2027" in H1/title but body has no year; club roster unchecked; Lisbon-heavy | "2027" mismatch; excerpt generic | none | n | n | P2 |
| lisbon-metro-cais-sodre-closure-august-2026 | Lisbon metro Cais do Sodré closed 8–26 Aug | «метро Лиссабона закрыто» | EXPIRED (station reopened 27 Aug 2026) | title in future tense "закроют" | none | y | n | P2 |
| narkotiki-portugaliya-norte-zakon-mify-2026 | drugs law, thresholds, CDT | «наркотики Португалия закон», «легальна ли трава в Португалии» | partly stale: no mention of Lei 55/2023 | "2027" in title with body from 2026-08 | festivali (cross-link only) | n | n | P1 |
| pogodnye-preduprezhdeniya-portugalia-znoj | heat warnings (IPMA yellow) | «жара в Португалии что делать» | EXPIRED news (July 2026), partly evergreen | wrong category "Транспорт" | none | y | n | P2 |
| put-santyago-porto-camino-portugues-2026 | Camino Portugués from Porto | «Путь Сантьяго из Порту», «Camino Portugués маршрут» | rules ok; 2027 is a Holy Year (Xacobeo) and the note never says so | strong; "2027" not delivered | none | n | y | P1 |
| turizm-vnutri-portugalii-norte-2026 | weekend trips from Porto | «куда съездить из Порту», «выходные в Норте» | unsourced prices/claims; "2027" in title only | "2027" mismatch | put-santyago (light) | n | n | P1 |
| vina-vinodelni-norte-douro-vinho-verde-2026 | 11 wine houses Douro/Gaia/Minho | «винодельни Порту», «Douro винодельни экскурсия» | mostly evergreen; one factual slip | "2027" mismatch | none | n | n | P1 |

Clusters inside group D:
- Free museums: free-museums-portugal-changes-2026 vs lgoty-s-vnj-kulturnye-mesta-2026. Canonical: lgoty-s-vnj-kulturnye-mesta-2026, rewritten around the 52-day rule. Fold the news note into it and 301.
- Expired news (metro, heat): fold into evergreen guides or noindex. The metro note is Lisbon-only, off-strategy for the Porto satellite.
- Festival calendar, club guide, drugs guide: mutual links only, not cannibalising. All three must state the same year.

---

## PART 1 — ISSUES (notes)

**I-1 [P0] free-museums-portugal-changes-2026** — wrong rule
- Quote: «резиденты… могут бесплатно посещать… по воскресеньям и праздникам до 14:00. Просто покажите… карту резидента»
- Wrong. The Sunday/holiday regime ended. Since 1 Aug 2024, Portuguese citizens and residents get free entry on 52 days a year, any day of the week, to 37 state museums, monuments and palaces. Registration is by Cartão de Cidadão plus tax number. Whether a foreign título de residência is accepted at the ticket office is UNVERIFIED.
- The note contradicts itself: another line mentions "52 дня в году".
- FAQ says showing the original ВНЖ card is enough, "никакие другие документы" (UNVERIFIED, likely wrong).
- Stats are stale or incorrect. The note says «почти 900 000 бесплатных визитов… 18%». Press of 1 Aug 2026 (rr.pt) reports nearly 1.7 million free entries, 306 thousand by foreigners.
- Status: the government told the European Commission it will revise the regime (discrimination vs other EU residents). A commitment is reported for the end of H1 2027. The minister says the scheme will not be scrapped, only revised. No decision yet.
- official_links are only aima.gov.pt and agora.imigrante.pt; they should be Ministry of Culture and DGPC. Tags include 'arenda' and 'food' (wrong). Category "AIMA и записи" is wrong.
- Source: https://portugal.gov.pt/gc24/comunicacao/noticias/novo-regime-de-gratuitidade-no-museu-e-monumentos. Press (secondary): rtp.pt, observador.pt, rr.pt.
- Fix: rewrite as "52 дня в году, как записаться, что будет в 2027", merge into lgoty-s-vnj, add a Nota box.

**I-2 [P1] festivali-portugalii-2026-muzyka-porto-norte** — all dates past
- Quote: «Календарь май–сентябрь 2026… 11–14 июн — Primavera Sound Porto»
- Stale as of 2026-12-01. Build the 2027 edition. 2027 dates, from press and aggregators only (UNVERIFIED on official sites):
  - Primavera Sound Porto: 10–13 June 2027, Parque da Cidade. Lineup announced 29 Oct 2026. Format returns to three main days plus a closing electronic party.
  - NOS Alive: 8–10 July 2027, Algés.
  - Boom: 18–25 July 2027, Idanha-a-Nova, 30th anniversary. The note's date already matches.
- Neopop, Coura, Marés Vivas 2027 dates not found; add when announced.
- Title idea: «Фестивали Португалии 2027: даты, Primavera Porto, Neopop». Keep slug or 301 from the old one.

**I-3 [P1] narkotiki-portugaliya-norte-zakon-mify-2026** — 2023 amendment missing
- Quote: «Закон № 30/2000 и последующие нормы не делают вещества „разрешёнными…"»
- The note never names Lei 55/2023, the second amendment of Lei 30/2000 (in force 1 Oct 2023), which also changes DL 15/93. Per press and law-firm summaries (DR page did not render, so UNVERIFIED in primary):
  - Possession above the 10-day supply is an indicium that the purpose may not be consumption. If it is shown the drugs were exclusively for personal use, the judicial authority archives or acquits and refers the person to the CDT.
  - Acquisition and possession for own consumption remain an administrative offence.
  - Growing for own consumption is punishable by up to 3 months or a fine.
  - The government was to update Portaria 94/96 within 30 days; whether it did is UNVERIFIED.
- The note's «чуть больше порога без признаков сбыта → иногда всё же CDT» is vague and has no legal basis. «Культивирование каннабиса дома… превышение личного контекста» ignores the specific rule on growing.
- Thresholds in the note (cannabis ~25 g, hashish ~5 g, cocaine ~2 g, heroin/amphetamine ~1 g, MDMA ~1 g, LSD ~10 doses) are the widely quoted Portaria 94/96 values. UNVERIFIED against the current consolidated text.
- «MDMA ~1 г или ~10 таблеток» and «явка… ориентир ~72 часа» are UNVERIFIED.
- «сбыт… 4–12 лет» matches art. 21 DL 15/93 as I know it (UNVERIFIED in primary).
- Fixes: add a Nota box citing Lei 30/2000, Lei 55/2023 (https://diariodarepublica.pt/dr/detalhe/lei/55-2023-221432122) and Portaria 94/96. official_links are only SICAD/EUDA/PSP/GNR/AIMA/112, no statute. Drop "2027" from the title. Do not shorten.

**I-4 [P1] put-santyago-porto-camino-portugues-2026** — misses the Holy Year
- Quote: title «гайд для релоканта 2027»
- 2027 is a Xacobeo (Holy) Year, because 25 July falls on a Sunday. The note has zero mentions of Xacobeo, Holy Year or «святой год». That is the largest search and logistics factor for 2027: crowding, albergue booking, Santiago events. Not checked against xacobeo.gal, UNVERIFIED.
- The Nota refers to «сентябрь 2026» and prices are "ориентир 2026", so the "2027" in the title is not delivered.
- Rules (100 km walking, 200 km bike, two stamps a day in the last 100 km, Coastal merges at Redondela) are correct. The "13 days Central" table is a coastal hybrid, as the Nota admits.

**I-5 [P1] turizm-vnutri-portugalii-norte-2026** — unsourced numbers
- Quote: «Не путайте бесплатный проезд residentes Porto (lepta 07.2026) с Andante.»
- A "free transport for Porto residents" claim is sourced to a Telegram chat only. UNVERIFIED; check STCP / Andante / Câmara do Porto.
- Quote: «A1 Porto–Lisboa — ориентир €20–25 portagem». That seems low (I recall about €27 each way). UNVERIFIED; check Brisa.
- Quote: «Coimbra + IKEA с 07.2026» is an unsupported claim.
- «уточните бесплатные дни… через DGPC» is now exactly the 52-day rule; link to the rewritten museums note.
- Title has "2027" while the body cites 2025 and 2026 chats.

**I-6 [P1] vina-vinodelni-norte-douro-vinho-verde-2026** — DOC naming error
- Quote: «Vinho Verde — DOC Minho»
- The DOC is "Vinho Verde"; "Minho" is the Vinho Regional / IGP. The institution for Vinho Verde is the CVRVV, not IVDP (which covers Port and Douro). Fix the glossary and the official link (vinhoverde.pt).
- Visit prices (flight €15–35, lunch €40–80) say «цифры с офсайта» but no per-house links. No founding dates for houses in a "история дома" guide. No closed days or harvest season.
- Source: not opened (CVRVV, IVDP). The DOC mistake is certain from general knowledge; mark detail UNVERIFIED.

**I-7 [P2] gastronomiya-norte-porto-braga-restorany-2026**
- Quote: «Ориентир €10–14» (francesinha) vs «Francesinha €12–18» later. Internal contradiction.
- Michelin references (Yeatman, Pedro Lemos) are unsourced and no date. UNVERIFIED.
- "2027" in seo_title and description while the body is 2026.

**I-8 [P2] braga-cultural-life-guide** — contamination and truncation
- Body includes: «Стрелки часов нужно будет перевести на 1 час назад» and «Ярмарка занятости для тех, кому 45+… 10 октября». Pasted news fragments, expired and off-topic.
- seo_title truncated: «Афиша Браги: как найти события и воркшопы в».
- official_links are gov.pt and deco.proteste.pt only. Nothing on cm-braga.pt, Theatro Circo, GNRation, São João de Braga (23–24 June), Semana Santa. The query «афиша Браги» gets no facts.

**I-9 [P2] kluby-portugalii-tehno-underground-2026**
- Title "2027" with no 2027 content. Mostly Lisbon (Kremlin, Lux Frágil, Ministerium, Temple, Planeta Manas); only Gare and Industria for Porto. Off-strategy for the Porto satellite.
- Venue closures unchecked. UNVERIFIED.
- Private fetish and sex-positive events: keep neutral, no contacts.

**I-10 [P2] lisbon-metro-cais-sodre-closure-august-2026** — expired
- Station closed 8–26 Aug and reopened on 27 Aug 2026 per press. Reason was railway signalling for the future Circular Line (not a generic «ремонт»); Circular Line is reported due Q1 2027.
- Lisbon only. Noindex or fold into a Lisbon-trip guide.

**I-11 [P2] pogodnye-preduprezhdeniya-portugalia-znoj** — expired news
- Written 2026-07-26 for a heat wave. Category "Транспорт" is wrong. Keep the evergreen part (IPMA colours, heat stroke, SNS 24 808 24 24 24) as «Жара в Порту: IPMA, что делать», with IPMA/DGS links, then 301.

---

## PART 2 — Pillar guides (9), main site

Common facts:
- All have `corridor_slugs: [ru-speaking-to-portugal]`.
- **None link to porto.emigro.online.** Four link to `portugal.emigro.online/notes/...`: vnj-portugaliya-d8-d7 (5 links), pervye-30-dnej (5), portugaliya-vs-ispaniya (1), prodlenie (1). The other five link to no satellite. Confirm whether portugal.emigro.online redirects to porto.emigro.online (both resolve to Vercel).
- The satellite has no standalone page for D7/D8, citizenship, golden visa or company registration, so no cannibalisation there.
- Real cannibalisation:
  - Slug `prodlenie-vnzh-portugaliya-aima-2026` exists both as a main-site guide and as a satellite note (also a hand guide .ts) with near-identical title and body. Choose the main-site pillar as canonical and cross-link or canonical it.
  - Satellite `pervyj-mesyac-portugaliya-checklist` vs pillar `pervye-30-dnej-v-portugalii-2026` share the "first month" intent. Pillar canonical for the general query, satellite for family/Porto, cross-linked.
  - Supporting satellite pages the pillars should link with `porto.emigro.online` URLs: aima-agora-zapis-2026, nif-porto-kak-poluchit-2026, aima-centro-aristides-de-sousa-mendes-porto-2026.
- Titles say "2027" while content updated Sept–Nov 2026 with 2026 figures (see P-2).

| slug | topic | target query | freshness | title/meta | satellite twin | thin | Nota | worst sev |
|---|---|---|---|---|---|---|---|---|
| d7-vs-digital-nomad-visa-sravnenie | D7 vs D8 | «D7 или D8 Португалия» | RMMG €920 correct for 2026; 2027 changes Jan 1 | title "2027", desc "2026"; D7 "без права работать" claim | none | n | y (Nov 2026) | P1 |
| golden-visa-portugal-rozhdenie-rebenka-grazhdanstvo-2026 | ARI + baby born in PT | «золотая виза рождение ребёнка гражданство» | matches LO 1/2026 art. 1.º/1 f) | "2027" | none | n | y | P2 |
| grazhdanstvo-portugalii-golden-visa-ari-2021-2022-2026 | citizenship for ARI 2021–22 | «гражданство Португалии Golden Visa 2021» | cutoff date inconsistent | "2027" | none | n | y | P1 |
| grazhdanstvo-portugaliya-ispaniya-2026 | PT vs ES citizenship | «гражданство Португалии 2027 сколько лет» | 10/7 years correct; "непрерывного" wrong | "2027" | none | n | y | P1 |
| pervye-30-dnej-v-portugalii-2026 | first 30 days | «первые 30 дней в Португалии» | fee range stale | "2027" | pervyj-mesyac-portugaliya-checklist | n | y (July) | P1 |
| portugaliya-vs-ispaniya-vnj-2026 | PT vs ES residence | «Португалия или Испания ВНЖ» | PT part ok; ES DNV figure doubtful | "2027" | none | n | y | P1 |
| prodlenie-vnzh-portugaliya-aima-2026 | renew residence card | «продление ВНЖ Португалия» | availability window ended 31 Oct 2026 | "2027" | same slug as satellite note | n | n | P1 |
| registratsiya-kompanii-v-portugalii-2026 | Lda / Empresa na Hora | «регистрация компании в Португалии» | verified correct | title "2027" with "IRC 19%" (2027 = 18%) | none | n | y | P2 |
| vnj-portugaliya-d8-d7-grazhdanstvo-2026 | D8/D7 main pillar | «ВНЖ Португалия D8 D7» | RMMG ok; fee wrong | title "2027" vs seo_title "2026" | none | n | y (Sept) | P0 |

## PART 2 — ISSUES (pillars)

**P-1 [P0] vnj-portugaliya-d8-d7-grazhdanstvo-2026** — wrong € fee (AIMA table)
- Quote: «типовой пакет temporary renovação ≈ €440,20 (€133 receção e análise + €307,20 concessão/renovação)». Repeated in quick_answer and in the Nota.
- AIMA's table says otherwise:
  - €307,20 (digital €230,40) is "Apreciação do pedido" for a request to waive the consular residence visa (art. 88.º n.º 2, 89.º, etc.). It is not the renewal fee.
  - Temporary AR concession or renewal (art. 75.º n.º 1) is €114,30 (digital €85,80).
  - Receção e análise is €133,00 (digital €99,80).
  - So the line items add up to about €247,30 (paper) or €185,60 (digital), before any card issuance fee (not checked).
- The sister pillar prodlenie-vnzh-portugaliya-aima-2026 explicitly warns not to use the €307,20 row as a renewal price. The two pillars contradict each other.
- ARI renovação €4 210,30 matches the table.
- Source: https://aima.gov.pt/media/pages/documents/dc677d0005-1772305205/tabela-de-taxas-e-demais-encargos-a-cobrar-pelos-procedimentos-administrativos.pdf
- Fix: replace with the line items and "точную сумму смотрите в DUC", in quick_answer, fee section and Nota.

**P-2 [P1] All pillars** — year mismatch and RMMG 2027
- Quote: title «D8 и D7 Португалия 2027 — ВНЖ, AIMA и гражданство» with seo_title «D8 Португалия 2026…». Titles carry "2027", descriptions "2026".
- RMMG 2027 is €970 from 1 Jan 2027 (OE2027 proposal of 8 Oct 2026; Concertação Social deal +€50 a year). That makes D7 about €970/мес, D8 4×970 = €3 880/мес, and the "12×RMMG" savings guide about €11 640. Several pillars hardcode €920 / €3 680 / €11 040 (d7-vs-digital, vnj-portugaliya-d8-d7, portugaliya-vs-ispaniya, pervye-30-dnej, grazhdanstvo-portugaliya-ispaniya).
- The Notas in d7-vs-digital and portugaliya-vs-ispaniya already say thresholds rise from 2027, which is good, but give no numbers.
- Plan: update in one pass when the 2027 RMMG decree appears in DR (expected late December). Add a threshold table «до 31.12.2026 / с 01.01.2027». Do not shorten.
- Sources: DL 139/2025 (2026 = €920, via press and law firms; DR page itself did not render). 2027 = UNVERIFIED as final decree.

**P-3 [P1] grazhdanstvo-portugaliya-ispaniya-2026** — "непрерывного" is wrong
- Quote (checklist): «10 лет непрерывного legal residence (с учётом выездов)»
- Lei Orgânica 1/2026 art. 15.º n.º 3 sums periods of legal residence "seguidos ou interpolados" inside a maximum window of 9 years (CPLP/EU) or 12 years (others). Continuity is not required.
- Art. 15.º n.º 4 (count from the application, introduced in 2024) is revoked. The pillars say "10 лет с даты residence title", which agrees with art. 15.º/1 (legal residence under a title); add the citation.
- Source read: https://files.diariodarepublica.pt/1s/2026/05/09500/0000200020.pdf. Add a worked example with the 12-year window.
- Also art. 6.º/1 c) lets the language and culture proof be «teste ou certificado», and d) covers rights and duties and the state's organisation. The guide's wording is close.

**P-4 [P1] Pending-case cutoff inconsistent** (grazhdanstvo-portugalii-golden-visa-ari… vs grazhdanstvo-portugaliya-ispaniya… and the ARI Nota)
- Quote A (ARI guide frontmatter, Nota, quick_answer): «подача nationality до 18.05.2026 ≈ 5 лет»; «поданные до 18 мая 2026 включительно».
- Quote B (same ARI guide body, and the PT/ES guide): «Заявки, поданные до 19 мая 2026, остаются по прежним правилам (ст. 7.º/2)».
- Art. 7.º/2 says procedures "pendentes à data da entrada em vigor" keep the old Lei 37/81. Justiça says the new rules apply to applications filed after entry into force, with entry into force on 19 May. GSN Advogados reads it as: filed up to 19 May old rules, from 20 May new rules. A file submitted on 19 May is therefore the edge case. Pick one wording across guides and flag the edge day for a lawyer.
- The "ориентир 5 лет" for old files should say the old rule and that time was counted from the application under LO 1/2024 (UNVERIFIED in DR here).
- Sources: DR LO 1/2026 art. 7.º; https://justica.gov.pt/en-gb/Noticias/Lei-da-Nacionalidade-novas-regras-entram-em-vigor-a-19-de-maio

**P-5 [P1] d7-vs-digital-nomad-visa-sravnenie** — D7 and the right to work
- Quote (quick_answer): «D7 — для пассивного дохода… без права работать в Португалии»; also «попытка де-факто работать удалённо на D7 — нарушение условий визы… может привести к аннуляции».
- I could not find a legal basis. Lei 23/2007 does not, as far as I know, forbid a D7 holder from working; the D7 test is passive-income evidence at application. The text presents consulate practice as law and drives the "D7→D8 замена категории" advice. UNVERIFIED either way; needs a check with vistos.mne.gov.pt or AIMA or a lawyer. Soften to «D7 оформляют по пассивному доходу; при активном доходе из-за рубежа консульства ждут D8».
- «воссоединение по закону 61/2025 с 23.10.2025… 2 года ВНЖ спонсора» (art. 98.º) is plausible but I did not open the DR page. UNVERIFIED.

**P-6 [P2] portugaliya-vs-ispaniya-vnj-2026** — Spain figures and IFICI framing
- Quote: «DNV ≈ €2.442/мес (200% SMI)». Spain SMI 2026 is €1 221 in 14 payments; 2×1 221 skips the 14/12 conversion. The usually published threshold is about €2 849/month. UNVERIFIED (Spanish primary not opened). The decimal mark "€2.442" is also inconsistent.
- «IFICI привязан к PT-работодателю/структуре»: IFICI covers listed high-value professions (Portaria 352/2024) for employees and self-employed in eligible entities, and requires no PT tax residence in the previous 5 years. "Фрилансер с иностранными клиентами не попадает" is a simplification. UNVERIFIED; check EBF art. 58-A.
- NHR closing 1 Jan 2024 with transition to 31 Mar 2025 matches what I know (UNVERIFIED in DR).
- RMMG €920, Beckham 24% up to €600k, 5-year PMЖ match.

**P-7 [P1] prodlenie-vnzh-portugaliya-aima-2026** — time-bound block
- Quote: «На 26 октября 2026 года AIMA указывает доступность… с 1 июля 2025 года по 31 октября 2026 года».
- The window has already passed. Refresh from the current AIMA announcement, or reword to "по состоянию на дату обновления" with a visible date. Page has `review_tier: volatile` but no recheck since 26 Oct.
- «право проживания… шесть месяцев после окончания карты, истёкшей после 30 июня 2025» — AIMA claim; I did not reopen the AIMA news page. UNVERIFIED.
- Same slug as a satellite note (cannibalisation). No Nota box here.

**P-8 [P1] pervye-30-dnej-v-portugalii-2026**
- Quote: «сбор (ориентир €85–170 — сверяйте на дату)». AIMA's table gives €133 + €114,30 = €247,30 (paper) or €99,80 + €85,80 = €185,60 (online). The range is too low.
- Quote: «биометрия 8–24 месяца, в Лиссабоне чаще 15–24» is unsourced. UNVERIFIED.
- Lisbon-heavy; add the Porto angle and link the satellite AIMA Porto note.
- Nota dated July 2026; the citizenship fix on 19 May is present in the body.

**P-9 [P2] registratsiya-kompanii-v-portugalii-2026** — verified, one title fix
- Verified against Justiça: Empresa na Hora €360, all partners attend, capital deposit within 5 business days, start declaration within 15 days, RCBE within 30 days. IRC per Lei 64/2025: 19% for periods starting 2026, 18% from 2027, 17% from 2028; SME rate 15% on the first €50 000 from 2026 (16% in 2025).
- Quote: seo_title «Регистрация компании в Португалии 2027 — Lda за €360, IRC 19%». In 2027 the general rate is 18%. Change to "2026" or "IRC 19%→18%".
- Justiça page now dated 23.11.2026; the guide cites 28.07.2026. Recheck at the next pass.
- Not covered: derrama municipal/estadual, Segurança Social contributions for gerentes. Add as footnote.

**P-10 [P2] golden-visa-portugal-rozhdenie-rebenka-grazhdanstvo-2026**
- Verified against Justiça: a child born in Portugal needs a parent with at least 5 years of legal residence (art. 1.º/1 f)). Art. 6.º/2 for minors is cumulative with school attendance. Matches the guide.
- «Старая льгота art. 6.º/5 Lei 37/81 отозвана» is UNVERIFIED.
- ARI routes: real estate closed since 2023 (Lei 56/2023) and fund route from €500 000 are stated in the D8 pillar and match my knowledge; UNVERIFIED in DR here.

## Sources checked
- https://files.diariodarepublica.pt/1s/2026/05/09500/0000200020.pdf (Lei Orgânica 1/2026, read arts. 6, 7, 8, 15)
- https://justica.gov.pt/en-gb/Noticias/Lei-da-Nacionalidade-novas-regras-entram-em-vigor-a-19-de-maio
- https://aima.gov.pt/media/pages/documents/dc677d0005-1772305205/tabela-de-taxas-e-demais-encargos-a-cobrar-pelos-procedimentos-administrativos.pdf
- https://justica.gov.pt/Servicos/Empresa-na-Hora/Como-funciona
- https://portugal.gov.pt/gc24/comunicacao/noticias/novo-regime-de-gratuitidade-no-museu-e-monumentos
- https://diariodarepublica.pt/dr/detalhe/lei/55-2023-221432122 (search summary only; page did not render)
- Press (secondary): rr.pt, observador.pt, dnoticias.pt, deco.proteste.pt, thelineofbestfit.com, portugalresident.com, gsnadv.com.
