-- Germany EU Blue Card thresholds 2027: BMI Bekanntmachung zu § 18g AufenthG, BAnz AT 22.12.2026 B2

update emigro_program_requirements
set value_text = '€53 100/год брутто — общий порог 2027; €48 108,60/год брутто с 2027 — дефицитные профессии (IT, инженерия, медицина и др.), выпускники (<3 лет) и IT-специалисты без диплома (3+ года опыта за 7 лет); для сниженного порога нужно согласие BA. В 2026 году — €50 700 и €45 934,20/год. Пороги публикуются на каждый календарный год. При продлении Blue Card действуют те же правила, что и при её выдаче, включая зарплатный порог (§ 8 Abs. 1 и § 18g Abs. 6–7 AufenthG)'
where id = '34ab34fb-f38f-4ee3-adb0-ba5e41507fe4';

update emigro_program_sources
set
  source_url = 'https://www.bundesanzeiger.de/pub/publication/A27XnceQ8Ml0GZYYyQ9/content/A27XnceQ8Ml0GZYYyQ9/BAnz%20AT%2022.12.2026%20B2.pdf',
  label_en = 'Bundesministerium des Innern — Blaue Karte EU 2027 (BAnz AT 22.12.2026 B2)',
  label_ru = 'BMI — пороги Blue Card на 2027 год (BAnz AT 22.12.2026 B2)',
  raw_excerpt = 'Mindestbruttogehälter für die Blaue Karte EU 2027: 53 100 Euro jährlich nach § 18g Absatz 1 Satz 1 AufenthG; 48 108,60 Euro jährlich nach § 18g Absatz 1 Satz 2 sowie Absatz 2 AufenthG. (BMI, Bekanntmachung vom 25.11.2026, Bundesanzeiger, BAnz AT 22.12.2026 B2.) Пороги Blue Card на 2027 год; проверено 31.12.2026.',
  last_verified = '2026-12-31'
where id = '3dd79ca2-d2ef-4a9b-98f9-1441968f530c';

update emigro_program_versions
set eligibility_rule = '{"and":[{"==":[{"var":"passport_iso2"},"RU"]},{"==":[{"var":"has_job_offer"},"yes"]},{">=":[{"var":"annual_salary_eur"},48108.6]}]}'::jsonb
where id = 'c0000000-0000-4000-8000-000000000016';