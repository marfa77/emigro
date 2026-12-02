-- Language an event is held in (pt, en, pt+en, ru), shown on calendar cards.
alter table public.outdoor_events add column if not exists lang text;

-- People who signed in with Telegram on emigro (calendar members strip).
-- Server-only, service role; no public access.
create table if not exists public.site_users (
  tg_user_id bigint primary key,
  first_name text,
  username text,
  photo_url text,
  created_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now()
);

create index if not exists site_users_created_idx on public.site_users (created_at);

alter table public.site_users enable row level security;

grant select, insert, update, delete on table public.site_users to service_role;

-- Everyone who already marked «Я иду» is a member too.
insert into public.site_users (tg_user_id, first_name, username, photo_url, created_at, last_seen_at)
select distinct on (tg_user_id) tg_user_id, first_name, username, photo_url, created_at, created_at
from public.event_going
order by tg_user_id, created_at
on conflict (tg_user_id) do nothing;
