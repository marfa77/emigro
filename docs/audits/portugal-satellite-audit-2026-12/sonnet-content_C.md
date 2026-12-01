> Сырой вывод Sonnet (2026-12-01). Не проверен построчно; источник истины — ../portugal-satellite-audit-2026-12.md (статусы V/U/✗).

# Group C (life / healthcare / family / transport / SIM) — content audit, 2026-12-01

Read-only. Hand guides (TS in `lib/community-notes/guides/`) override the DB export for 6 slugs; those were audited from the TS: `meditsina-norte-sns-chastnaya-stomatologiya-2026`, `mezhdunarodnye-shkoly-portugaliya-2026`, `porto-vs-braga-semya-mezhdunarodnaya-shkola-2026`, `platnye-dorogi-shtrafy-avariya-portugaliya-norte-2026`, `zamena-voditelskih-prav-portugaliya-2026`, `pervyj-mesyac-portugaliya-checklist`. For these, the DB export still has seo_title with "2027" (e.g. "Интернет PT 2027", "Portagens Norte 2027", "Porto vs Braga 2027", "Международные школы PT 2027", "Обмен прав… 2027"); the TS titles say 2026, so the DB value is dead data unless the override does not cover seo_title (check on live page).

None of the 25 notes contains a "Nota Emigro (fact-check)" box (grep = 0 in all notes and all 6 hand guides).

Systemic defect (affects ~12 notes): chat-digest bullets from unrelated topics were injected into body_paragraphs / key_takeaways / body_sections. Examples: driving-licence Decreto-Lei text inside SNS, SIM-adjacent and local-services notes; solar eclipse inside the family-doctor guide; EV registration statistics inside the SIM guide; AI-health survey + football outbreak inside the lost-pet guide; Peugeot sale + Tekever drone + power-of-attorney inside the transport guide; consulate-queue chat inside the kindergarten guide; haircut chatter inside the utente guide; a port-captain story inside the scams guide. Fix: strip, as P2 everywhere.

## Per-note table

| slug | topic | target query (RU) | freshness | title+meta | cannibalises with | thin? | Nota | worst |
|---|---|---|---|---|---|---|---|---|
| abono-prenatal-automatico-portugal-2026 | automatic pre-natal allowance via SNS | пособие для беременных в Португалии / abono pré-natal как получить | stale mechanism, wrong amount | T ok (50), D 152 ok | maternity-care-law-change (soft) | n | n | P0 |
| beauty-services-braga-porto-2026 | hairdresser/cosmetologist in Braga/Porto | парикмахер Брага / русскоязычный мастер Порту | fresh-ish, unsourced prices | T ok, D 156; section on IEFP off-topic | poisk-mestnyh-uslug | y | n | P2 |
| car-child-safety-rules-portugal-2026 | EU child-presence detection in new cars | датчик ребёнка в машине ЕС 2026 | wrong | T 40 ok, D 160 | novye-pravila-bezopasnosti-avto | y | n | P0 |
| digital-safety-and-scams-portugal-2026 | phishing/scams in Portugal | мошенники в Португалии / SMS от Finanças фишинг | fresh, unsourced | T ok, D 157; no named official sources | none | n | n | P2 |
| elektromobil-tesla-v-portugalii-2026 | EV ownership, charging, ISV/IUC | электромобиль в Португалии налоги зарядка | wrong year ("2026–2027 писали") | T "EV/Tesla PT 2027" 32 chars, D 90 (short), 2027 not real | mashina-portugaliya-kupit-arenda-import-2026 (group other) | n | n | P1 |
| kindergarten-choice-braga-porto-2026 | creche/pré-escolar choice | детский сад в Порту/Браге / creche Португалия | stale (misses Creche Feliz) | T ok, D 158 | porto-vs-braga (weak) | n | n | P1 |
| maternity-care-law-change-portugal-2026 | law on rights in pregnancy/birth | роды в Португалии права / закон о родах | stale (law now published) | T ok, D 154 | abono-prenatal (weak) | y (news) | n | P1 |
| meditsina-norte-sns-chastnaya-stomatologiya-2026 (hand) | SNS + private insurance + dentist, Norte | медицина в Португалии SNS страховка стоматолог | partly stale | T 60 chars (long), D 133 | sns-* cluster (hub vs how-to) | n | n | P0 |
| mezhdunarodnye-shkoly-portugaliya-2026 (hand) | ranking of international schools | международные школы Португалии цены | fresh, many unsourced | TS T 2026 ok; DB T "2027" 27 chars | porto-vs-braga (overlap), Lisbon-heavy | n | n | P1 |
| novye-pravila-bezopasnosti-avto-portugalia-2026 | EU GSR2 safety systems for new cars | обязательные системы безопасности новых авто ЕС июль 2026 | mixed | T ok, D 158 | car-child-safety | y (empty sections) | n | P1 |
| pervyj-mesyac-portugaliya-checklist (hand) | first month for a Golden-Visa family | первый месяц в Португалии чек-лист | stale/unsourced fees | T mismatches slug (Golden Visa only); D 193 (too long) | none | n | n | P1 |
| pets-civil-protection-portugal-2026 | animals in civil-protection plans | закон о животных гражданская защита Португалия | expired news | T ok, D 150 | pets-in-north | y | n | P2 |
| pets-in-north-portugal-guide | pets: vet, chip, shelters, costs | собака/кошка в Португалии ветеринар чип | fresh, incomplete | T "2027" (wrong year), D 160 | pets-civil, poterya | n | n | P1 |
| platnye-dorogi-shtrafy-avariya-portugaliya-norte-2026 (hand) | tolls, fines, accidents | платные дороги Португалия Via Verde штрафы | partly unsourced | TS ok; DB T "2027" | mashina-portugaliya (group other) | n | n | P1 |
| poisk-mestnyh-uslug-portugaliya-2026 | finding tradespeople | найти мастера в Португалии сантехник | fresh | T ok, D 156 | beauty | y | n | P2 |
| porto-vs-braga-semya-mezhdunarodnaya-shkola-2026 (hand) | Porto vs Braga for a family | Порту или Брага для семьи с ребёнком | fresh, rent/deposit error | TS ok; DB T "2027" | mezhdunarodnye-shkoly | n | n | P1 |
| poterya-pitomtsa-portugaliya-gid-2026 | lost pet | потерялась собака Португалия | fresh, noisy | T ok, D 155 | pets-in-north | n | n | P2 |
| public-transport-porto-braga-guide-2026 | Andante, free Porto pass, CP, TUB | общественный транспорт Порту / бесплатный проезд Порту | fresh core, no prices | T ok, D 155 | none | n | n | P1 |
| sim-card-portugal-guide-2026 | choosing a SIM | SIM-карта Португалия какой оператор | fresh, no prices | T ok, D 147 | sim-card-portugal-norte (duplicate) | n | n | P2 |
| sim-card-portugal-norte-guide-2026 | choosing a SIM (Norte) | то же | same | T "2027" wrong; D 150 | sim-card-portugal-guide | n | n | P2 |
| sns-registration-changes-2026 | SNS registration for residents | как получить номер utente / записаться в SNS | doubtful | T 36 chars short; D 107 short | sns-utente-family-doctor, utente-sns-permanente | n | n | P0 |
| sns-utente-family-doctor-portugal | utente + family doctor | семейный врач Португалия / номер utente | stale (Manifestação) | T truncated ("… в"); D 149 | other two SNS notes | n | n | P0 |
| utente-sns-permanente-guia-norte | temporary to permanent utente | постоянный номер utente | unverified | T ok, D 154 | other two SNS notes | y (narrow) | n | P1 |
| vybor-internet-provaydera-portugaliya-2026 | home internet provider | интернет домой Португалия MEO NOS Vodafone | fresh | T "Интернет PT 2027" wrong year (DB), D 110 short | none | n | n | P2 |
| zamena-voditelskih-prav-portugaliya-2026 (hand) | non-EU licence exchange | обмен водительских прав Португалия | mostly fresh, internally inconsistent | TS T 2026 ok (44), DB "2027" | none | n | n | P1 |

Severity counts: P0 = 5 (abono-prenatal, car-child-safety, meditsina hand guide, sns-registration, sns-utente-family-doctor); P1 = 12; P2 = 8; P3 = 0.

## Duplicate / cannibalisation clusters

1. SNS / utente (3 notes + hub). Queries "номер utente", "семейный врач", "SNS регистрация". Canonical: `sns-utente-family-doctor-portugal` (broadest, evergreen, guide) after fixing P0s. Merge `sns-registration-changes-2026` (news-kind, its useful part is "what to bring/Atestado") and `utente-sns-permanente-guia-norte` (one-issue) into it as sections ("если у вас временная регистрация", "что принести: Atestado de Residência"), 301 both to canonical. `meditsina-norte-sns-chastnaya-stomatologiya-2026` stays as the hub (SNS + private + dentist) and links down to the canonical; do not merge.
2. SIM. `sim-card-portugal-guide-2026` canonical (longer, clean slug, no fake "2027"); merge anything Norte-specific from `sim-card-portugal-norte-guide-2026` and 301 it. Add real prices/eSIM/Digi/Lyca to canonical. `vybor-internet-provaydera-portugaliya-2026` stays separate (home internet) and cross-links.
3. Pets (3 + lost pet). Canonical hub: `pets-in-north-portugal-guide` (rename slug target query to "собака/кошка в Португалии: чип, прививки, ветеринар"). Fold `pets-civil-protection-portugal-2026` in as a short "Lei n.º 38/2026" box (expired news), 301. Keep `poterya-pitomtsa-portugaliya-gid-2026` as its own page (distinct query), cross-linked.
4. Car safety news. `car-child-safety-rules-portugal-2026` and `novye-pravila-bezopasnosti-avto-portugalia-2026` both describe the 7 July 2026 EU rules; canonical `novye-pravila-bezopasnosti-avto-portugalia-2026` (rewrite around GSR2 list), delete the child-presence page as wrong, 301. Better: fold into `mashina-portugaliya-kupit-arenda-import-2026` as a box.
5. Pregnancy. `maternity-care-law-change-portugal-2026` + `abono-prenatal-automatico-portugal-2026` → one evergreen guide "Беременность и роды в Португалии: SNS, пособие, права" (new canonical slug, or keep abono as canonical for the money query and merge the law news into the births guide). Both are single-issue news.
6. Local services. `beauty-services-braga-porto-2026` → merge into `poisk-mestnyh-uslug-portugaliya-2026` (canonical, local services hub), 301.
7. Schools. `mezhdunarodnye-shkoly-portugaliya-2026` (rating) vs `porto-vs-braga-semya-mezhdunarodnaya-shkola-2026` (districts/rent): different queries, keep both, but remove duplicated rent numbers from the schools guide. `kindergarten-choice-braga-porto-2026` stays; link to both.

Expired / off-strategy: `pets-civil-protection`, `maternity-care-law-change`, `car-child-safety` (expired/mis-stated news). Lisbon content on the Porto satellite: `mezhdunarodnye-shkoly` (St Julian's, CAISL, King's College, United Lisbon, IPS in Lisbon/Cascais); trim to a short "Lisboa" paragraph, keep Norte (OBS, CLIP, LFIP, Deutsche Schule Porto, CLIB, CJD). `poisk-mestnyh-uslug` quotes Lisbon prices ("в Lx").

## ISSUES

### P0

1. slug: abono-prenatal-automatico-portugal-2026
   quote: "для первого эшелона (самые низкие доходы) это около 160 евро в месяц"
   wrong: seg-social practical guide (published 24 Jul 2026, IAS 2026 = €537.13) lists pre-natal allowance for a single baby per bracket: 1st €190.98, 2nd €161.65, 3rd €132.07, 4th €88.43 (monthly; 5th bracket gets nothing; twins ≈ double). €160 is the 2nd bracket, not the 1st. Pre-natal also stops above the 4th bracket and asset test is €128,911.20 (240×IAS), none of which is mentioned.
   source checked: https://www.seg-social.pt/ptss/pssd/documento/cmc20h6d800pqkl2y3q3ur06i (Guia Prático, 24/07/2026). Legal basis for 2026 amounts: Portaria n.º 60/2026/1 of 5 Feb (found via search, text not opened: UNVERIFIED).
2. slug: abono-prenatal-automatico-portugal-2026
   quote: "он вносит информацию в единую систему здравоохранения... Вам больше не нужно собирать справки и лично подавать заявление"
   wrong: gov.pt (11 Aug 2026): the doctor issues the pregnancy certificate (from week 13), the woman must AUTHORISE sharing it via SNS 24 portal/app, Segurança Social then sends an attribution proposal to her Segurança Social Direta mailbox, which she must ACCEPT within the deadline. It is not automatic by the doctor's entry. The FAQ line "подать заявление вручную в течение 6 месяцев" is unsourced (UNVERIFIED). The official_links list AIMA, which is irrelevant.
   source: https://www.gov.pt/noticias/abono-de-familia-pre-natal-ja-pode-ser-atribuido-automaticamente
3. slug: car-child-safety-rules-portugal-2026
   quote: "с 7 июля 2026 года все новые типы транспортных средств... обязаны иметь систему Child Presence Detection (CPD)"
   wrong: the 7 July 2026 GSR2 step (Regulation (EU) 2019/2144) for all newly registered cars is the driver distraction warning (ADDW) and pedestrian/cyclist AEB; none of the sources found mention mandatory child presence detection (it is a Euro NCAP scoring item, not a type-approval mandate). "Италия с 2020 первой" refers to a national seat-alarm law, not an EU rule. Also contradicts the sibling note. Whole premise is unsupported. Primary text not opened: mark UNVERIFIED but treat as wrong until checked against EUR-Lex 2019/2144.
   source: web summaries of GSR2 phase 3 (service-public.gouv.fr A18954, ACL Luxembourg); EUR-Lex not fetched.
4. slug: meditsina-norte-sns-chastnaya-stomatologiya-2026 (hand guide)
   quote: "Taxa moderadora за приём GP — ориентир около €4,50 (таблица ACSS; сверяйте актуальную)"
   wrong: consultations in centros de saúde are no longer charged (exemption since 2022; also SNS-prescribed exams and hospital first/follow-up consultations). Urgência without referral from centro de saúde or SNS 24 is still charged, capped at €40 per visit; the "€18–20" figure is only a rough local range (UNVERIFIED against the ACSS table). Also: SNS 24 or centro-de-saúde referral waives the urgência fee (the guide implies this only partly). Exemptions missing: under-13s, pregnant women, blood donors, economic insufficiency (request via SNS 24).
   source: https://www.cgd.pt/Site/Saldo-Positivo/leis-e-impostos/Pages/isencao-de-taxas-moderadoras.aspx (secondary); sns.gov.pt / ACSS table not opened. UNVERIFIED for the exact urgência tariffs.
5. slug: sns-utente-family-doctor-portugal
   quote: "принятый документ о Manifestação de Interesse"
   wrong: manifestação de interesse was abolished in June 2024; it cannot be offered as a 2026 qualifying document. Without a residence permit, SNS access goes via the Junta de Freguesia attestation of residence (>90 days) at the UCSP; the guide never states this. Also states "taxa moderadora, около 18–20 евро" with no source; title truncated ("…в").
   source: https://www.gov.pt/guias/migrantes-cuidados-de-saude-em-portugal ; ERS FAQ https://ers.pt/en/users/frequently-asked-questions/faq/access-of-foreign-citizens-to-healthcare-services-in-the-national-health-service-sns/ (summaries only, UNVERIFIED on exact current wording).
6. slug: sns-registration-changes-2026
   quote: "Основное изменение 2026 года — обязательное подтверждение адреса через Atestado de Residência."
   wrong: the Atestado de Residência from the Junta is the long-standing route for people WITHOUT a residence permit (residence >90 days); it is not a 2026 change and not required of permit holders. Same note's FAQ says "для получения постоянного номера utente нужен ВНЖ ... временный номер при наличии NIF" which conflicts with the sibling note (utente "присваивается на всю жизнь"). Also in the key text: "Atestado ... С 2026 года это основная причина для отказа" is unsourced and Lisbon-specific (Arroios junta case reported by DN). I could not find a 2026 regulatory change: UNVERIFIED either way, so the "official 2026 change" label must go until a DRE/SNS source is cited. Body contains the driving-licence DL 114/2026 paragraphs (off-topic).
   source: https://www.dn.pt/sociedade/arroios-limita-acesso-de-imigrantes-a-atestados-de-residencia ; gov.pt migrants guide above.

### P1

7. slug: utente-sns-permanente-guia-norte
   quote: "временный номер ... полученный без ВНЖ, обычно действует год"
   problem: no source for a one-year "temporary utente"; the FAQ of the same note says "номер utente присваивается один раз и на всю жизнь". Self-contradiction; the premise (temporary → permanent swap) is UNVERIFIED. Also "atestado не старше 3 месяцев" is practice, unsourced. Off-topic dentist price, shelter and haircut bullets in key_takeaways.
8. slug: kindergarten-choice-braga-porto-2026
   quote: "Стоимость варьируется от €350 до €600 и выше в месяц."
   problem: omits Creche Feliz: free creche for children born since 1 Sep 2021 in the social/solidarity network, public creches and amas, with private creches able to join; since April 2026 applications only via Segurança Social Direta. A guide with private prices only misleads. Also "Приоритет у семей с низким доходом" and pré-escolar 3–6 years/April–May window are unsourced (public pré-escolar enrolment window is about 15 Apr–15 Jun: UNVERIFIED here). Consulate/power-of-attorney chat bullets are injected into key_takeaways.
   source: https://www.gov.pt/noticias/medida-de-creches-gratuitas-alargada-a-rede-lucrativa ; https://www.cgd.pt/Site/Saldo-Positivo/protecao/Pages/creches--gratuitas.aspx (secondary; seg-social page not opened).
9. slug: maternity-care-law-change-portugal-2026
   quote: "В 2025 году парламент Португалии одобрил поправки..."
   problem: wrong year and stale. Parliament approved the amendment on 17 Jul 2026 (Livre bill, committee text replaced "violência obstétrica" by "práticas inadequadas, desrespeitosas ou não consentidas"); promulgated Aug 2026; published as Lei n.º 57/2026 of 24 Aug 2026. The 2025 law was Lei n.º 33/2025. The note (last updated 21 Jul) never gives the law number and wrongly credits PSD with the bill. Also "63% → 21% епизиотомий" statistic is unsourced.
   source: https://diariodarepublica.pt/dr/detalhe/lei/57-2026-1161149390 (listed in search; not opened, so number UNVERIFIED); https://www.dnoticias.pt/2026/8/13/502337-promulgado-o-diploma-sobre-direitos-na-gravidez-que-elimina-referencia-a-violencia-obstetrica/
10. slug: novye-pravila-bezopasnosti-avto-portugalia-2026
    quote: "С 7 июля 2026 года все новые автомобили в ЕС должны быть оснащены системой экстренного торможения (ESS) и еще семью обязательными ассистентами"
    problem: ESS (emergency stop signal) is not a July 2026 novelty; the real 7 July 2026 step is ADDW + pedestrian/cyclist AEB for all new registrations; "семь ассистентов" is unsourced. Body_sections "official/practice" have empty paragraphs (only headings) — thin/structurally broken. Official links point to IMT licence-exchange and ISV pages, not to GSR2.
    source: EU Reg. 2019/2144 (not opened); secondary: https://www.service-public.gouv.fr/particuliers/actualites/A18954. UNVERIFIED.
11. slug: pets-in-north-portugal-guide
    quote: "Штраф за отсутствие регистрации может достигать нескольких сотен евро."
    problem: no figure, no law. Missing: dog licence (licença de cão, Junta), mandatory rabies vaccine for dogs, import rules (EU pet passport/third-country), dangerous breeds, and Lei n.º 38/2026. FAQ correctly says cats born after 25 Oct 2019 need a chip (consistent with DL 82/2019: not re-verified, UNVERIFIED). Title says "2027". Key_takeaways contain raw chat fragments ("Мы не говорим по португальски").
12. slug: platnye-dorogi-shtrafy-avariya-portugaliya-norte-2026 (hand)
    quote: "Multa по портажем — если проезд не оплачен в 5 дней, штраф + административный сбор"
    problem: the payment window on electronic tolls is counted in working days; "5 дней" is ambiguous. Unsourced figures: "Via Verde ~€6/мес.", "€20–25 в одну сторону Порту–Лиссабон", "€50–150 за выходные", "оплата multa в первые 15 дней со скидкой 50%" (voluntary-payment rule needs the exact ANSR rule). EasyToll "до 30 дней" unverified. Sources listed are portals, not the law (Decreto-Lei/Lei das portagens). All UNVERIFIED.
13. slug: porto-vs-braga-semya-mezhdunarodnaya-shkola-2026 (hand)
    quote: "залог 2–3 месяца + caução 1–2 месяца — закладывайте €4 000–8 000 на старте в Foz"
    problem: Portuguese law caps the caução at two months' rent; stacking a 2–3 month "залог" plus a caução misleads (mark UNVERIFIED this session; check Código Civil art. 1076 / Lei 56/2023). Rents per area (Foz €1 100–1 600 etc.) are cited to Idealista without a link or date.
14. slug: mezhdunarodnye-shkoly-portugaliya-2026 (hand)
    quote: "Oporto British School — OBS... единственный IB Diploma в Norte. Fees 2025/26 ~€8 990–14 585."
    problem: "единственный IB Diploma в Norte" is unsourced, fees are 2025/26 (not 2026/27), IB averages and Spear's ranking unsourced. Heavy Lisbon/Cascais content on the Porto satellite. Memory rule: personal criteria for CLIP/Elan stay out of public copy; the line "Критерии Emigro (2026)" and ranked verdicts should stay neutral (check). Fees and rankings need a "по данным сайта школы на [дата]" footnote.
15. slug: pervyj-mesyac-portugaliya-checklist (hand)
    quote: "Продление ARI стоит около €4 210,30, а temporary renovação D7/D8 — около €440,20."
    problem: AIMA fee figures unsourced and unverified (UNVERIFIED; no AIMA fee table opened). Topic is Golden Visa-family only but the slug/target query ("первый месяц в Португалии чек-лист") is generic; guide never addresses non-ARI newcomers. DB meta description 193 chars (>160). "Минимальное пребывание ARI исторически мягче" is vague.
16. slug: public-transport-porto-braga-guide-2026
    quote: "Штраф... за безбилетный проезд... составляет от 120 до 350 евро"
    problem: unsourced (UNVERIFIED); the guide gives no Andante prices at all. Verified context: free public transport for Porto-resident Cartão Porto. holders started 10 Jul 2026 (Metro, CCP, Rede Unir, CP in the metropolitan area; validation still required; applications at cartao.porto.pt / Gabinete do Munícipe). Andante Metropolitano monthly €40, 3 zones €30, family pass €80 for two (secondary sources, price not official-checked). Note says "бесплатный проезд на всём транспорте" — scope not stated precisely; criterion is "morada" in Porto municipality (note says morada fiscal; sources say registered residence: UNVERIFIED). Injected chat noise (car sale, drone, power of attorney).
    source: https://rr.pt/noticia/pais/2026/07/10/transportes-publicos-gratuitos-para-residentes-do-porto-ja-a-partir-de-hoje/477815/ (listed, not opened).
17. slug: zamena-voditelskih-prav-portugaliya-2026 (hand)
    quote: "Официально gov.pt ориентирует на порядка 60 дней" vs FAQ "Официально ориентир около двух недель на анализ"
    problem: two different "official" processing times in the same guide. Unverified: "С 21 января 2026 подача только через A Minha Carta de Condução", "код 794", "обмен без экзаменов для России, Беларуси, Украины, Казахстана". Verified: DL n.º 114/2026 was published 8 Jun 2026 (DR 109/2026) amending the RHLC and ties foreign-resident licences to residence-permit validity; gov.pt gives 2 years to exchange for convention countries and 185 days of driving as non-resident; countries outside the conventions must exchange immediately and sit an exam. IMT page said 90 days (can drive if request filed) — guide matches this. The DL text itself was not opened (UNVERIFIED on code 794 and timing). Needs a Nota fact-check box with these numbers and a link to the DR text.
    source: https://www.gov.pt/servicos/trocar-carta-de-conducao-estrangeira-por-portuguesa ; https://www.imt-ip.pt/condutores/reconhecimento/troca-de-titulo-de-conducao-estrangeiro/
18. slug: elektromobil-tesla-v-portugalii-2026
    quote: "Участники @autolife_pt в 2026–2027 писали, что на «obscure» зарядках Mobi.E станция не работает"
    problem: impossible date (2027 in a December 2026 audit), "2027" in title/desc, "Decreto n.º 93/2025 убирает обязательный контракт с CEME" (wrong instrument name pattern, not found — UNVERIFIED), ISV=0/IUC exemption for pure EV stated without 2026 budget-law check (UNVERIFIED; Orçamento do Estado 2026), "recall блокирует IPO с марта 2025" unsourced. Tariffs per kWh are owner anecdotes. Meta description 90 chars.

### P2

19. slug: sim-card-portugal-guide-2026 / sim-card-portugal-norte-guide-2026
    quote: "Для этого нужен только паспорт" (pre-paid)
    problem: no tariff, no eSIM/Digi/Lyca/Amigo/Yorn/Moche, no price at all (0 € mentions in both notes) — weak for "SIM карта Португалия цена". Claim "WOO/UZO — виртуальные операторы NOS/MEO" should be checked (UNVERIFIED). EV registration stats injected in the first note. Norte guide title says "2027". Duplicates.
20. slug: vybor-internet-provaydera-portugaliya-2026
    quote: "Интернет PT 2027 — MEO/NOS/Vodafone" (DB seo_title)
    problem: wrong year; the "€117,43" ANACOM anecdote is one chat case stated as evidence; driving-licence paragraph injected. 24-month limit on fidelização is consistent with Lei 16/2022 (not re-verified; UNVERIFIED). Complaint body is named "CIAB" with a generic expansion; verify the actual body (CICAP/centros de arbitragem or ANACOM complaint book) before publishing.
21. slug: pets-civil-protection-portugal-2026
    quote: "Муниципалитеты по всей Португалии теперь обязаны включать в планы по ЧС эвакуацию, размещение и снабжение домашних животных"
    problem: no law number. Found: Lei n.º 38/2026 of 3 Aug (promulgated 27 Jul), in force 8 Aug 2026, amends the civil protection base law, Lei 65/2007 and SIOPS, creates an animal reception area; coverage is "animais" generally, not only companion animals (UNVERIFIED nuance). Expired news: fold into pets hub with a one-paragraph box.
    source: https://diariodarepublica.pt/dr/detalhe/lei/38-2026-1153917999 (listed in search, not opened).
22. slug: poterya-pitomtsa-portugaliya-gid-2026
    quote: "Половина жителей готовы лечиться у искусственного интеллекта..." (inside a lost-pet guide)
    problem: injected health-survey and tournament-outbreak text; official steps (SIAC update, GNR, municipal vet, Lei 38/2026 irrelevant) lack legal references. Fix by cleaning.
23. slug: digital-safety-and-scams-portugal-2026
    quote: "Капитан порта Каминья Виейра Перейра... стоимость брошенного грузовика... 400 000 €"
    problem: off-topic bullets; no named official channels (Polícia Judiciária, PSP, Banco de Portugal, CNCS, Portal das Finanças alerts) or 'report' numbers; hand-wavy "1068 участников чата". Add concrete scam types (CTT, MB WAY, Via Verde, AIMA fake appointments) with official links.
24. slug: poisk-mestnyh-uslug-portugaliya-2026
    quote: "в Lx в чатах просят €40–80 за визит + материалы"
    problem: Lisbon price and injected Decreto-Lei 114/2026 paragraphs (off-topic); "в Порту/Браге на 15–25% ниже, чем в Лиссабоне" unsourced. Absorb the beauty note.
25. slug: beauty-services-braga-porto-2026
    quote: "мужская стрижка обойдется в 16–18€"
    problem: one-chat price, unsourced; off-topic IEFP section ("Когда нужен не пилинг, а работа"). Thin; merge into poisk-mestnyh-uslug.

## Title / meta fixes (summary)

- Remove fake "2027" from DB seo_title where hand guide does not override: elektromobil, mezhdunarodnye-shkoly, pets-in-north, sim-card-norte, vybor-internet, plus DB values for platnye-dorogi, porto-vs-braga, zamena.
- Truncated: sns-utente-family-doctor-portugal ("…SNS Португалии в"). Too short descriptions (<130): sns-registration-changes (107), mezhdunarodnye-shkoly (113), porto-vs-braga (110), platnye-dorogi (107), vybor-internet (110), elektromobil (90). Too long: pervyj-mesyac DB (193), meditsina title (60).
- Suggested Russian-query-first titles: "Номер utente и семейный врач в Португалии 2026: как получить"; "Бесплатный проезд в Порту 2026: карта Porto. и Andante"; "Пособие для беременных (abono pré-natal) 2026: суммы и как получить"; "Creche Feliz 2026: бесплатные ясли в Португалии"; "SIM-карта в Португалии 2026: тарифы и eSIM".

## Missing topics worth a page (Porto satellite)

Creche Feliz / free creche; Andante prices and passe jovem (sub-23 free); abono de família for children (2026 amounts, Portaria 60/2026/1); SNS 24 how-to; parental leave (licença parental, 2026 amounts, UNVERIFIED); pet import to Portugal from Russia/third countries; IUC/ISV for imported cars (group other).
