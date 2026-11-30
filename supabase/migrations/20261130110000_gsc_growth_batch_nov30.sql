-- GSC growth batch 30 Nov 2026: prod SEO patches for satellite notes + cyprus family program copy.
-- Apply in production after deploy; do not run from agent against prod DB.

update community_notes
set
  seo_title = 'IBAN esteri в Италии 2026: запрет дискриминации',
  seo_description = 'IBAN esteri в Италии: отказ только из-за страны счёта в SEPA незаконен (EU 260/2012). Intesa, Poste, codice fiscale.',
  updated_at = now()
where slug = 'bank-iban-nerezident-italiya-2026' and country_key = 'italy';

update community_notes
set
  seo_title = 'ATM Milano 2026: zone Mi1–Mi9 e tariffe',
  seo_description = 'Zone ATM Milano Mi1–Mi9, abbonamento Mi1–Mi3, Trenord Malpensa e tariffe su atm.it. Guida Emigro per la metro.',
  updated_at = now()
where slug = 'transport-milano-atm-trenord-2026' and country_key = 'italy';

update emigro_programs
set
  summary_ru = 'Присоединение к супругу, ребёнку или другому иждивенцу с легальным residence permit на Кипре. Подача в Migration Department (CRMD); ВНЖ CY ≠ Шенген.',
  updated_at = now()
where slug = 'cyprus-family-reunification';

update emigro_news_digests
set
  seo_title = 'Соцжильё в Австрии 2026: кто может подать',
  seo_description = 'Муниципальное соцжильё (Sozialwohnung) в Австрии: кто претендует, как считают доход и чем отличаются регионы. Не частная аренда — проверьте местное Bauamt.',
  updated_at = now()
where slug = 'austria-story-2026-10-30-1u0tsy';