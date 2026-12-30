-- Visited countries tracker in @emigro_ebot.
-- Written and read only by the server. A map is private until its owner creates a link.

create table if not exists public.emigro_country_marks (
  tg_user_id bigint not null,
  code text not null check (code ~ '^[A-Z]{2}$'),
  status text not null check (status in ('been', 'lived', 'want', 'through')),
  updated_at timestamptz not null default now(),
  primary key (tg_user_id, code)
);

-- first_name is stored only when the owner chose to show it.
-- kind 'plan' is a «My 2027 plan» card: the year and exactly the countries picked for it.
create table if not exists public.emigro_country_shares (
  token text primary key,
  tg_user_id bigint not null,
  first_name text,
  kind text not null default 'map' check (kind in ('map', 'plan')),
  plan_year smallint,
  plan_codes text[],
  created_at timestamptz not null default now(),
  disabled_at timestamptz,
  check ((kind = 'plan') = (plan_year is not null and plan_codes is not null))
);

create index if not exists emigro_country_shares_user_idx on public.emigro_country_shares (tg_user_id);

-- A friend agreed to compare maps through this link.
create table if not exists public.emigro_country_compares (
  share_token text not null references public.emigro_country_shares (token) on delete cascade,
  friend_tg_user_id bigint not null,
  created_at timestamptz not null default now(),
  primary key (share_token, friend_tg_user_id)
);

create index if not exists emigro_country_compares_friend_idx on public.emigro_country_compares (friend_tg_user_id);

alter table public.emigro_country_marks enable row level security;
alter table public.emigro_country_shares enable row level security;
alter table public.emigro_country_compares enable row level security;

revoke all on table public.emigro_country_marks from anon, authenticated;
revoke all on table public.emigro_country_shares from anon, authenticated;
revoke all on table public.emigro_country_compares from anon, authenticated;

grant select, insert, update, delete on table public.emigro_country_marks to service_role;
grant select, insert, update, delete on table public.emigro_country_shares to service_role;
grant select, insert, update, delete on table public.emigro_country_compares to service_role;
