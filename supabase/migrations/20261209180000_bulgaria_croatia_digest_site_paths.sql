-- Align Bulgaria & Croatia news topic site_paths with Poland/Portugal: digest as guide path
-- (sitemap digest URL + hub «Справочник» internal links).

UPDATE emigro_news_topics
SET
  site_paths = jsonb_set(
    jsonb_set(
      COALESCE(site_paths, '{}'::jsonb),
      '{guide}',
      '"/ru/bulgaria/digest"'::jsonb
    ),
    '{wizard}',
    COALESCE(site_paths->'wizard', '"/ru/bulgaria/wizard"'::jsonb)
  ),
  updated_at = now()
WHERE key = 'bulgaria';

UPDATE emigro_news_topics
SET
  site_paths = jsonb_set(
    jsonb_set(
      COALESCE(site_paths, '{}'::jsonb),
      '{guide}',
      '"/ru/croatia/digest"'::jsonb
    ),
    '{wizard}',
    COALESCE(site_paths->'wizard', '"/ru/croatia/wizard"'::jsonb)
  ),
  updated_at = now()
WHERE key = 'croatia';