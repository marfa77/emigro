-- Favourites and sent reminders for @emigro_ebot.
-- Written only by the server. A person gets a reminder for «Я иду» or a saved event.

create table if not exists public.event_saved (
  event_slug text not null,
  tg_user_id bigint not null,
  created_at timestamptz not null default now(),
  primary key (event_slug, tg_user_id)
);

create index if not exists event_saved_slug_idx on public.event_saved (event_slug);

create table if not exists public.event_reminders (
  event_slug text not null,
  tg_user_id bigint not null,
  kind text not null,
  sent_at timestamptz not null default now(),
  primary key (event_slug, tg_user_id, kind)
);

alter table public.event_saved enable row level security;
alter table public.event_reminders enable row level security;

grant select, insert, update, delete on table public.event_saved to service_role;
grant select, insert, update, delete on table public.event_reminders to service_role;
