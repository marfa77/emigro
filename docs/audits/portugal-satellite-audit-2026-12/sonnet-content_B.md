> Сырой вывод Sonnet (2026-12-01). Не проверен построчно; источник истины — ../portugal-satellite-audit-2026-12.md (статусы V/U/✗).

# Content audit B: housing (23 notes), audit date 2026-12-01

Read-only. Hand guides in `lib/community-notes/guides/*.ts` exist for 11 of the 23 slugs, so the TS file is what renders. The md export was compared against the TS for the rent and buy guides and they match on the numbers checked. Hand-guide slugs: arenda-dolgosrok-porto-braga-2026, arenda-kvartiry-lisbon-pervyi-mesyac-2026, kupit-kvartiru-portugaliya-norte-2026, pokupka-zemli-..., matosinhos-zhizn-..., porto-rajony-..., porto-novostrojki-..., klimat-norte-..., regiony-portugalii-..., portugal-destination-tips-regiony-2026, mashina-portugaliya-....
All other notes are DB-only, auto-generated from chat digests ("Словарь…", "Главное:", chat bullets).

## 0. Primary-source facts checked (reference for the fixes)

| Fact | Verified value | Source |
|---|---|---|
| Rent update coefficient 2026 | 1.0224 (+2.24%), Aviso 23174/2025/2, DR 19 Sep 2025 | diariodarepublica.pt / INE (via Cuatrecasas, CGD) |
| Rent update coefficient 2027 | 1.0256 (+2.56%), Aviso 24199/2026/2, DR 2.ª série n.º 191, 1 Oct 2026. Optional for the landlord; needs registered letter with 30 days' notice | diariodarepublica.pt / INE (via Cuatrecasas, DECO, Público) |
| Caução and advance rent | Código Civil art. 1076, as amended 2023 (OE2023 / Lei 56/2023 Mais Habitação). Advance rent max 2 months, caução max 2 months. Both stack: 2+2 is the legal ceiling | diariodarepublica.pt Lei 56/2023, idealista, CGD. UNVERIFIED against consolidated CC text (DRE page did not render) |
| Pending change | Government rental reform (approved by the Council of Ministers in July 2026 and sent to Parliament) proposes advance rent up to 3 months and no cap on caução. I found no final approval. Today's law is still 2+2 | eco.sapo.pt, idealista 23 Jul 2026. UNVERIFIED final status; re-check before any publish |
| Imposto do Selo on rent | 10% of one monthly rent. Landlord is liable and the contract is communicated to AT | Verba 2 TGIS (from memory, not re-fetched) |
| Porta 65 Jovem | Age 18–35, income cap 4×SMN. 2026 RMMG is €920, so cap is €3,680. Support 30–50% of rent, up to 60 months, applications open year-round on Portal da Habitação (IHRU). Not for rooms | gov.pt/servicos/candidatar-se-ao-porta-65-jovem |
| IMT 2026 | Tables per Ofício-Circulado 40129/2026, brackets +2%. IMT Jovem (≤35, first home, HPP): full exemption up to €330,539, partial up to €660,982. Imposto do Selo on purchase is 0.8% (from memory, not re-fetched) | info.portaldasfinancas.gov.pt |
| IMI | Urban rate 0.30–0.45% set by the município. Porto 0.324% for 2026. Braga cut from 0.33% to 0.32% | portaldasfinancas SFP-Taxas-2026, Observador |
| IVA 6% on housing construction | DL 97/2026 of 20 May. Applies to construction/rehab contracts (empreitadas), sale price cap €660,982, buyer must use as HPP within 24 months. If the buyer moves out there is a penalty (10% IMT, per ECO) | AT Ofício-Circulado 25116/2026 and 25118/2026 |
| IVA on AC and heat pumps | Reduced 6% (verba 2.37) lapsed 30 Jun 2025. Standard 23% since 1 Jul 2025 | occ.pt, AT |
| BdP mortgage rules | Recomendação Macroprudencial n.º 1/2026, applies from 1 Aug 2026: DSTI cap cut from 50% to 45%. Young-buyer public guarantee runs only to end-2026 | bportugal.pt (via dnoticias, dinheirovivo, observador). UNVERIFIED on bportugal.pt directly |
| Euribor | 6M ≈ 3.01% in mid-Nov 2026. ECB raised rates 10 Sep 2026 and held on 29 Oct. BdP new-loan average was 2.82% in Nov 2025 (last figure I found) | comparaja (secondary). UNVERIFIED on bportugal.pt |
| Prices/m² (INE) | National median Q2 2026 about €2,445/m². Lisboa concelho about €5,300. AMP about €2,500–2,670. Porto concelho and Braga not found in the results | ine.pt (via press). UNVERIFIED for Porto/Braga |
| Noise (RGR, DL 9/2007) | Obras inside residential buildings: weekdays 8–20h with a posted notice. Night period for neighbour noise is 23:00–07:00 | DL 9/2007 (via DECO, CGD). DRE fetch failed, UNVERIFIED in primary text |

## 1. Per-note table

Columns: slug | topic | target query | freshness | title/meta | cannibalises with | thin | Nota | worst severity

| slug | topic | target query | freshness | title+meta | cannibalises with | thin? | Nota | sev |
|---|---|---|---|---|---|---|---|---|
| arenda-dolgosrok-porto-braga-2026 | long-term rent Porto/Braga: caução, fiador, budgets (CANONICAL) | как снять квартиру в Порту / Браге долгосрочно | stale: no 2026 or 2027 coefficient, though it says 2027 | H1 and seo_title say "2027" but body is 2025–26. seo_title is OK in length but has no demonym. Meta 150 chars OK | arenda-kvartiry-braga-porto-guide, how-to-rent-..., arenda-braga-sever-..., arenda-studenty-... | n | **y** (but softens art. 1076 to "часто до 2 мес") | P1 |
| arenda-kvartiry-braga-porto-guide | "guide for a beginner" rent in Porto and Braga | аренда квартиры в Порту, как снять жильё в Португалии | wrong year (title "2027") | Generic H1 ("гайд для новичка"). seo_title carries "2027" | arenda-dolgosrok (a weaker copy) | n, but padded with chat noise | n | **P0** (prepayment "≤3 мес") |
| how-to-rent-apartment-north-portugal-2026 | how to rent when 50 applicants per ad | как снять квартиру в Португалии без поручителя | stale | Title is OK (a query). seo_title says "2026" | arenda-dolgosrok, arenda-kvartiry-braga-porto-guide | n | n | **P0** ("4–12 месяцев" normalised) |
| arenda-braga-sever-portugalii | where to look for rent in Braga + fireplace upkeep | аренда квартиры в Браге | fresh enough | seo_description is truncated ("…"). Meta mixes fireplaces and search | arenda-dolgosrok, arenda-studenty-... | y | n | P2 |
| arenda-studenty-braga-guimaraes-2026 | student season in Braga/Guimarães (Sept news) | аренда жилья в Браге студенты | **expired news** (Sept 2026) | "Сезон открыт" is a news headline. Meta OK | arenda-braga-sever, arenda-dolgosrok | y | n | P2 |
| arrendamento-jovem-porto-2026 | "what Gen Z looks for", rental market trends | аренда для молодых Порту, porta 65 | stale / mislabelled | Slug and H1 promise "Arrendamento Jovem" but the body has no Porta 65 and no subsidy. seo_title is truncated ("зумеров для") | arenda-dolgosrok | y | n | P1 (intent mismatch) |
| mercado-imobiliario-2026-impacto-arrendamento | record sales 169,812 → rent pressure | рынок недвижимости Португалии 2026 | stale (2025 INE stats, Jul 2026 news) | seo_title truncated ("что ждет"). No year in the first 40 chars | arenda-dolgosrok, ipoteka-... | y | n | P2 (UNVERIFIED stats) |
| arenda-portugal-shum-i-kholod-2026 | noise, cold, neighbours when renting | шум соседей в квартире Португалия, холодно в квартире | fresh | "2027" in seo_title is not backed by content | shum-remont-sosedi, klimat-norte | n | n | P1 (quiet hours "22:00") |
| shum-remont-sosedi-portugal-2026 | renovation noise hours, complaints | можно ли делать ремонт в субботу Португалия | fresh | OK. Unrelated bullets in the body | arenda-portugal-shum-i-kholod | y | n | P2 |
| klimat-norte-zhara-vlazhnost-plesen-zima-2026 | Norte climate, damp, mould, AC | плесень в квартире Порту, климат севера Португалии | fresh | "2027" with no content change. Meta OK | arenda-portugal-shum, iva-climatizacao | n | n | P2 |
| iva-climatizacao-portugal-2026 | IVA on AC returned to 23% | IVA на кондиционер Португалия | stale (events of Jun 2025) | seo_title is a stub ("IVA климатизация PT 2026"). The category "Здоровье и SNS" is wrong. quick_answer is garbled | klimat-norte | **y** | n | P2 |
| kupit-kvartiru-portugaliya-norte-2026 | buying an apartment in Norte (CANONICAL buy) | как купить квартиру в Порту иностранцу | stale: no IMT/IS/IMI figures, no DSTI 45% | "Купить квартиру Norte PT 2027" is a keyword stub. "Norte" is not a Russian query | ipoteka-..., porto-novostrojki-... | n | n | P1 |
| ipoteka-portugal-stavki-rastut-2026 | mortgage rates growing (INE data to June) | ипотека в Португалии для иностранцев ставка | **stale** (June data, no Aug 2026 BdP rule) | Meta OK. Title promises "что значит для релокантов" | kupit-kvartiru | n | n | P1 |
| pokupka-zemli-postroyka-doma-norte-portugaliya-2026 | land and self-build in Norte | купить землю в Португалии построить дом | stale: no IVA 6% DL 97/2026, no IMT on land | seo_title is a stub ("Terreno Norte 2027 — PDM и риски"). Latin words | kupit-kvartiru (partial) | n | **y** | P1 |
| porto-novostrojki-klastery-community-2026 | new builds Porto, table, projects | новостройки Порту цены | stale (2026 prices, Aug) | OK ("Новостройки Porto 2027"). "Novostrojki" is a good query | kupit-kvartiru, live /novostroyki | n | n | P1 |
| porto-rajony-arenda-shkoly-parki-sport-2026 | Porto districts overview | районы Порту где жить | fresh | Slug says "arenda-shkoly-parki-sport" but the title says "без школ". Slug and title mismatch | matosinhos-zhizn, regiony-portugalii | n | n | P2 |
| matosinhos-zhizn-arenda-plyazh-leca-2026 | life in Matosinhos | жизнь в Матозиньюш, аренда | fresh | The quick_answer opens with a literary scene instead of the answer | porto-rajony | n | partial (mentions fact-check, no Nota block) | P2 |
| regiony-portugalii-ekspaty-klimat-tseny-2026 | regions for expats | где лучше жить в Португалии | fresh | seo_title "Регионы PT 2027" is not a query. Description contains "wizard Emigro" | portugal-destination-tips-regiony-2026 (partial) | n | n | P2 |
| portugal-destination-tips-regiony-2026 | 20 trips from Porto (tourism) | куда поехать из Порту | partly stale (Golegã 6–15 Nov 2026) | OK. Category "Досуг". It does not belong in a housing cluster | regiony-... (confusable slug) | n | n | P2 |
| mashina-portugaliya-kupit-arenda-import-2026 | car buy/rent/import | купить машину в Португалии | not verified | Uses "IMT" (Instituto da Mobilidade e dos Transportes). A reader will confuse it with the property tax IMT. Wrong group (cars) | none | n | n | P2 (UNVERIFIED ISV) |
| arenda-kvartiry-lisbon-pervyi-mesyac-2026 | Lisbon rent: contract, deposit | аренда жилья в Лиссабоне | stale: "около 2,2%" 2026 only | Lisbon on the Porto satellite (off-strategy) | arenda-lissabon-do-podpisi | n | n | P1 |
| arenda-lissabon-do-podpisi | Lisbon rent before signing | аренда Лиссабон что проверить до подписания | fresh in law | H1 says "2027", seo_title does not. Mismatch | arenda-kvartiry-lisbon-pervyi-mesyac | n | n | P2 |
| short-term-space-rental-braga-porto | hourly hall rental for workshops | аренда зала для мастер-класса Брага | fresh | Not housing. Written from one chat request | none | y | n | P2 (misfiled, thin) |

## 2. Cannibalisation clusters and recommended structure

### Cluster A. Rent in Porto/Braga (7 notes, one query family)
Canonical: **arenda-dolgosrok-porto-braga-2026** (hand guide, has Nota Emigro, budgets, documents, costs).
- arenda-kvartiry-braga-porto-guide: merge into canonical, then 301. It carries wrong data (3-month prepayment) and WoW/typhoon/Pingo Doce chat noise. Keep nothing except the "what is Imposto do Selo" line, corrected.
- how-to-rent-apartment-north-portugal-2026: merge into canonical. Move the only unique parts (Idealista response stats if verified, documents folder, fiador alternatives) into one section. Its "4–12 months" framing must not survive.
- arenda-braga-sever-portugalii: fold into **braga-districts-life** (other group) or a new section "Брага: где искать" in the canonical page. The fireplace paragraph is a tip for the climate guide. 301 to the canonical page.
- arenda-studenty-braga-guimaraes-2026: expired news. Option: noindex now, then fold into the canonical page under "сезонность: август–октябрь" (student wave, T1 near Gualtar €550→€650–700, UNVERIFIED).
- arrendamento-jovem-porto-2026: either rewrite as a true "Porta 65 Jovem / Arrendamento Jovem для релокантов" page (query is real, no page covers it) or merge a trend paragraph into the canonical page and 301. Recommend rewrite, it is the only way to rank for "arrendamento jovem" / "porta 65".
- mercado-imobiliario-2026-impacto-arrendamento: merge into canonical as a "рынок" paragraph. 301.
Result: 7 → 2 (canonical + a Porta 65 page).

### Cluster B. Noise and cold (3 notes)
Canonical: **klimat-norte-zhara-vlazhnost-plesen-zima-2026** (cold, mould, AC) and **shum-remont-sosedi-portugal-2026** (noise).
- arenda-portugal-shum-i-kholod-2026: split and 301. The noise paragraphs go to shum-remont, the cold/orientation checklist goes to klimat-norte. It repeats both and adds one wrong figure (22:00).
- iva-climatizacao-portugal-2026: thin, one news item. Merge into klimat-norte as a "AC: IVA 23% с 1 июля 2025" box and 301.
Result: 4 → 2.

### Cluster C. Lisbon rent (2 notes, off-strategy on the Porto satellite)
Canonical (if kept): **arenda-lissabon-do-podpisi** (cleaner, correct art. 1076, no invented stats). Fold arenda-kvartiry-lisbon-pervyi-mesyac-2026 into it. If the satellite does not need Lisbon, noindex both or point them to the main site. The Lisbon duplicate has Idealista figures, "NIF за 50–150 €" and an outdated coefficient.

### Cluster D. Buy / mortgage / new builds / land (4 notes, mostly distinct but overlapping)
- kupit-kvartiru-portugaliya-norte-2026 is canonical for "купить квартиру".
- ipoteka-portugal-stavki-rastut-2026: news-style and dated. Merge into the buying guide as "Ипотека для нерезидента (обновлено)" with the BdP DSTI 45% rule, or keep as a separate evergreen "ипотека иностранцу в Португалии" page rewritten around the query, not around the June rate news. The two notes currently contradict each other: 3.5–4.5% in the buying guide vs 2.85–3.1% in the mortgage note.
- porto-novostrojki-klastery-community-2026: keep. Distinct intent. It should link both ways with the live /novostroyki catalogue.
- pokupka-zemli-...: keep, add IVA 6% and IMT-on-land.

### Cluster E. Districts and regions (4 notes)
- porto-rajony-arenda-shkoly-parki-sport-2026 (Porto districts) and matosinhos-zhizn-... (Matosinhos) are distinct enough. Keep, but fix the slug/title mismatch of the districts page.
- regiony-portugalii-ekspaty-klimat-tseny-2026: keep, canonical for "где жить в Португалии".
- portugal-destination-tips-regiony-2026: tourism, not housing. Rename slug (it contains "regiony", which collides with the regions guide). Move to the tourism cluster (other group, with turizm-vnutri-portugalii-norte-2026).

### Not housing
- short-term-space-rental-braga-porto: misfiled, thin, from one chat request. Noindex or delete.
- mashina-portugaliya-...: car group, not mine. Note only the "IMT" naming problem.

## 3. ISSUES

### P0 (wrong legal or € fact)

1. **arenda-kvartiry-braga-porto-guide**
   - Quote: «По закону, предоплата (rendas adiantadas) не может превышать 3 месяца, а депозит (caução) — 2 месяца.»
   - Wrong: art. 1076 CC limits advance rent to 2 months (3 months is the pre-2023 rule that some sites still repeat). The same note also says landlords "просят предоплату за 2-3 месяца плюс депозит" as normal practice without calling it illegal.
   - Source: diariodarepublica.pt Lei 56/2023; idealista/CGD summaries. Primary CC text not re-fetched, so the exact numbering is UNVERIFIED, but the 2-month limit is consistent across sources.
2. **how-to-rent-apartment-north-portugal-2026**
   - Quote: «собственники просят от 4 до 12 месячных арендных плат при подписании договора» and «большая сумма на входе — это не всегда обман, а часто рыночная реальность».
   - Wrong: the legal ceiling is 2 months advance + 2 months caução. Asking 4–12 months is above that. The note normalises it. The FAQ answer "От 2 до 12" repeats it. A reader may pay and then cannot reclaim the excess.
   - Source: as issue 1. The canonical page itself says "красная линия 3+ месяца caução", which contradicts this note.
3. **arenda-kvartiry-braga-porto-guide**
   - Quote: «вы платите гербовый сбор (Imposto do Selo) в размере 10% от месячной платы»
   - Rate 10% of one monthly rent is right, but the tenant is not the taxpayer: the landlord is liable and communicates the contract. Telling the tenant "вы платите" is wrong. Another group-B note (Lisbon first month) says "обычно ложится на владельца" and also says «Проверяйте, кто именно платит stamp duty». The two disagree.
   - Source: Verba 2 TGIS / portaldasfinancas. UNVERIFIED in this run (from memory, not fetched).

### P1 (stale / unsourced / contradictory)

4. **all rent notes**: none mentions the rent update coefficients.
   - 2026: 1.0224 (+2.24%), Aviso 23174/2025/2. 2027: 1.0256 (+2.56%), Aviso 24199/2026/2 (DR 1 Oct 2026). It is optional, written notice 30 days ahead, applies only if the contract allows.
   - arenda-kvartiry-lisbon-pervyi-mesyac-2026 says «индексация аренды на 2026 год ориентируется на уровень около 2,2 процента». That is the 2026 figure (rounded), but it is a month stale as of December and says nothing for 2027.
   - Fix: a Nota box in the canonical rent guide. Source: diariodarepublica.pt (INE Aviso).
5. **arenda-dolgosrok-porto-braga-2026**
   - Quote: «Caução — обычно до 2 meses» and «в типовой рамке часто до двух месяцев каждая».
   - The page hedges a limit that is in the law (art. 1076, 2023 text). Soften wording lets chats' "6 months" claims survive. Also no mention of the Government reform that may lift the cap (proposal, not law). Recommend a firm statement "до 2 месяцев аванса + до 2 месяцев caução (art. 1076 CC), реформа 2026 в стадии законопроекта".
   - Source: diariodarepublica.pt Lei 56/2023. Reform status UNVERIFIED (eco.sapo.pt, idealista, Jul–Aug 2026).
6. **arrendamento-jovem-porto-2026**
   - Quote (slug/H1): «Аренда для молодых» / slug "arrendamento-jovem".
   - The page never mentions Porta 65 Jovem, the actual public programme (18–35, income ≤4×SMN = €3,680 in 2026, 30–50% of rent, up to 60 months). Search intent unmet. Real opportunity: no housing note covers Porta 65.
   - Source: gov.pt/servicos/candidatar-se-ao-porta-65-jovem.
7. **ipoteka-portugal-stavki-rastut-2026**
   - Quote: «Банк Португалии требует от банков проводить стресс-тесты, добавляя 3% к текущей ставке».
   - Not confirmed. I found only reports of +1.5 pp and I could not verify any "+3%". Also missing: BdP Recomendação 1/2026 from 1 Aug 2026 that cut the DSTI cap 50% → 45%; the note was updated 5 Aug and ignores it. Rate data stops at June 2026; Euribor 6M ≈ 3.0% in Nov 2026 and ECB raised rates on 10 Sep 2026.
   - Source: bportugal.pt macroprudential recommendation (UNVERIFIED directly; press reports only).
8. **ipoteka-... vs kupit-kvartiru-...**
   - Quotes: «Ставка в 2026 ориентир ≈ 3,5–4,5%» (buy guide) vs «по новым — 2,845%» (mortgage note).
   - Internal contradiction of about 1 pp. The buy guide's range is above any official average. Source for the official average: INE/BdP, not verified for 2026 beyond press.
9. **kupit-kvartiru-portugaliya-norte-2026**
   - Quote: «сверху ещё около 7–10% на налоги и нотариуса».
   - No IMT bracket table, no Imposto do Selo 0.8% line, no IMI (0.30–0.45%; Porto 0.324%, Braga 0.32%), no IMT Jovem (≤35, HPP: exemption up to €330,539, partial to €660,982). The 7–10% figure is unsourced; a typical range is lower for a ≤€400k second-hand home, so UNVERIFIED. The note also tells the reader to use the Finanças simulator, which is fine, but a page titled "налоги" should give the rates.
   - Source: Ofício-Circulado 40129/2026 (AT), SFP-Taxas-2026.
10. **kupit-kvartiru-... and porto-novostrojki-...**
    - Quote: «новостройка T2 примерно €3 500–5 500/m²» and «новостройка €2 200–5 500/m² в зависимости от муниципалитета» (same note, two ranges).
    - The range for Porto is stated two ways. INE median for Q2 2026 I found: national €2,445/m², AMP about €2,500–2,670, one central Porto parish €4,160. Porto concelho and Braga INE medians not found. The €/m² figures are asking prices from chats, not INE.
    - Source: ine.pt (UNVERIFIED for Porto/Braga).
11. **pokupka-zemli-postroyka-doma-norte-portugaliya-2026**
    - Quote: «налоги, проекты (€8k–25k)…» (no mention of IVA 6%).
    - Missing: DL 97/2026 (20 May 2026): construction contracts at 6% IVA, cap €660,982, HPP use within 24 months. This changes the self-build budget by about 17 points of IVA on the contractor invoice. It is stated correctly only in the newbuild note.
    - Source: AT Ofício-Circulado 25116/2026. Also no IMT rates for land (rústico vs urbano), UNVERIFIED, not looked up.
12. **arenda-portugal-shum-i-kholod-2026**
    - Quote: «шум … в часы тишины (с 22:00 до 7:00)» and FAQ «с 22:00 до 7:00 должен соблюдаться режим тишины».
    - The RGR night period is 23:00–07:00. The other noise note (shum-remont) says "запрещён с 23:00 до 7:00", so the two notes contradict each other. Source: DL 9/2007 via DECO/CGD, DRE text not retrieved, UNVERIFIED.
13. **arenda-kvartiry-lisbon-pervyi-mesyac-2026**
    - Quote: «получите NIF лично в Finanças или через представителя за пятьдесят-сто пятьдесят евро».
    - Non-EU residents without a PT address need a fiscal representative; the € range is unsourced. UNVERIFIED (AT, no price list found). Also "Modelo 2 — подтверждение регистрации" is unverified wording.
14. **arenda-dolgosrok / lisbon first month / how-to-rent (shared claim)**
    - Quote: «С августа 2025 арендатор может сам завершить регистрацию, если владелец затягивает процесс.»
    - Appears in 3 notes with no source and no link to the AT instruction. UNVERIFIED. Needs a Portal das Finanças reference before it stays.
15. **portugal-destination-tips-regiony-2026**
    - Quote: «Golegã 2026 — 6–15 ноября»
    - The date is in the past (today 1 Dec 2026). Also the slug "...regiony-2026" collides with regiony-portugalii-ekspaty-... Source: lusitano/Golegã programme, not checked.

### P2 (SEO / structure)

16. **iva-climatizacao-portugal-2026**: quick_answer is a leaked editorial note — «Не thin «одна цифра навсегда».» seo_title is "IVA климатизация PT 2026" (24 chars, no query form). Category "Здоровье и SNS" is wrong, should be "Жильё и быт". Facts themselves are right: 6% ended 30 Jun 2025, 23% since 1 Jul (AT/OCC). The "+17%" math (1.23/1.06) is right; "Worten, Leroy Merlin" price claim is unsourced.
17. **how-to-rent-apartment-north-portugal-2026** body: unrelated chat bullets (master class for 1–3 year olds on 9 Dec, lost keys, Jim's card). Also «рост на 36% … 24 отклика … падение арендных ставок на 2,4%» are quoted from Idealista with no link or date. UNVERIFIED.
18. **arenda-kvartiry-braga-porto-guide** body: chat noise («WoW Forever», «тайфун», «Pingo Doce», «Мне надо 7 местную машину арендовать»). Strip. H1 is a generic "гайд для новичка", the exact failure the brief names. Better: «Аренда квартиры в Порту и Браге: как снять и не потерять деньги».
19. **arenda-braga-sever-portugalii** body: toll/Via Verde bullet and a dog-shelter (ADAAVV) bullet inside a rent note. seo_description truncated with "…". Fireplace is a tangent, not the query.
20. **shum-remont-sosedi-portugal-2026** body: Halloween haunted house, "каждый хвалит своё болото" and other chat remnants.
21. **regiony-portugalii-ekspaty-klimat-tseny-2026** meta: «Перед визой D7/D8 — wizard Emigro» and key_takeaway «на pillar www». Internal jargon in public copy. Also not a query.
22. **Titles "2027" without 2027 content** (brief rule): arenda-dolgosrok (H1 and seo_title), arenda-kvartiry-braga-porto-guide, arenda-portugal-shum-i-kholod (seo_title), klimat-norte, kupit-kvartiru, pokupka-zemli, porto-novostrojki, porto-rajony, matosinhos, regiony, destination-tips, mashina. The one place with a 2027 fact (rent coefficient 1.0256) does not appear anywhere. Either add the 2027 coefficient box or drop "2027".
23. **Truncated seo_title**: arrendamento-jovem («тренды от зумеров для»), mercado-imobiliario («что ждет»).
24. **porto-rajony-...**: slug contains "arenda-shkoly-parki-sport" but H1/seo_title say "без школ". Mismatch; slug cannot be changed without a 301, but flag.
25. **Nota Emigro (fact-check)**: present only in arenda-dolgosrok-porto-braga-2026 and pokupka-zemli-...; matosinhos mentions fact-check without a Nota block. Missing in the other 20 notes, including every purchase/tax/mortgage page. Per house rules do not shorten; add the Nota box.
26. **mashina-...**: uses "IMT" for the Instituto da Mobilidade e dos Transportes; the housing notes use IMT for the property tax. Rename to "IMT (автотранспорт)" or spell out. ISV exemption claim (mudança de residência, ≥6 months owned) UNVERIFIED (CISV art. on transfer of residence not looked up).

### P3
27. Several notes begin with "Словарь …" glossary blocks and "Главное:" duplicates of the following bullet (the same line appears as a paragraph and as a bullet, e.g. in arenda-dolgosrok). Cosmetic, from the generator.
28. The same chat bullet appears in both body_paragraphs and body_sections (data duplication, not visible).

## 4. Satellite catalogues (note only; separate agent does the full linking)

- porto.emigro.online/doma: live (HTTP 200). Title «Дома без соседей сверху и снизу: закрытые посёлки и кварталы в Порту». About 20 project pages, e.g. /doma/villas-real, /doma/privilege-gaia, /doma/quinta-do-sardao.
- porto.emigro.online/novostroyki: live (HTTP 200). Title «Новостройки у Parque da Cidade: Фож и Матозиньюш, цены за м²». About 14 project pages, e.g. /novostroyki/foliage-foz, /novostroyki/quadrum, /novostroyki/nautilus-iv-matosinhos.
- Both catalogues link to each other, to "/" and to /calendar. **Neither links to any /notes/ housing guide.**
- **None of the 23 housing notes links to /doma or /novostroyki** (grep for both paths: zero matches). The new-build guide (porto-novostrojki-klastery-community-2026, 81 KB) even names projects (Seara, Antas Atrium, Fernão Magalhães 127, Marina Douro, Natura, Nautilus) without linking to the live catalogue. It should link to /novostroyki and mention that the catalogue holds the Nautilus IV listing. Likewise kupit-kvartiru and pokupka-zemli should link to /doma and /novostroyki.
- Internal linking inside the group: arenda-dolgosrok links to NIF, bank account, climate, first-month and Porto vs Braga notes; the other rent notes link out to nothing in my sample. Cross-links between the rent cluster pages are absent, so there is no signal about which page is canonical.

## 5. Gaps worth new pages (search demand, no page today)
- "Порта 65 Jovem / arrendamento jovem для иностранцев" (rewrite of arrendamento-jovem-porto-2026).
- "Налоги при покупке: IMT, Imposto do Selo, IMI в Порту и Браге (таблица 2026)" with IMT Jovem and the IVA 6% / 10% IMT penalty rule.
- "Повышение арендной платы 2026/2027: коэффициент 1,0224 / 1,0256, как проверить".
- "Контракт аренды: Imposto do Selo, регистрация, кто платит" (the content currently lives only as scattered sentences).
