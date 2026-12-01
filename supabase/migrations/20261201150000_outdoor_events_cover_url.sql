-- Photo shown on the site calendar only. The Telegram channel reads image_url, never this,
-- so aggregator and hand-picked rows can carry a picture without being auto-posted.
alter table public.outdoor_events add column if not exists cover_url text;
