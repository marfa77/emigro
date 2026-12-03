-- GSC growth batch 3 Dec 2026: Austria social-housing news SEO (Wohnberatung Wien, not Bauamt).
-- Prod rows patched separately by operator; migration is canonical record.

update emigro_news_digests
set
  seo_description = 'Соцжильё (Gemeindewohnung) в Австрии: кто претендует, как считают доход, чем отличаются земли. В Вене — Wohn-Ticket через Wohnberatung Wien.',
  updated_at = now()
where slug = 'austria-story-2026-10-30-1u0tsy';