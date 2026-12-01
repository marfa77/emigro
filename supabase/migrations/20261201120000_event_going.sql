-- «Я иду» on Porto calendar events. One row per Telegram user per event.
-- Written and read only by the server with the service role; no public access.

create table if not exists public.event_going (
  event_slug text not null,
  tg_user_id bigint not null,
  first_name text,
  username text,
  photo_url text,
  created_at timestamptz not null default now(),
  primary key (event_slug, tg_user_id)
);

create index if not exists event_going_slug_idx on public.event_going (event_slug, created_at);

alter table public.event_going enable row level security;

grant select, insert, update, delete on table public.event_going to service_role;
