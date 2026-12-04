-- Language each person picked in @emigro_ebot, and cached event translations.

create table if not exists public.calendar_user_lang (
  tg_user_id bigint primary key,
  lang text not null check (lang in ('orig', 'en', 'ru', 'pt')),
  updated_at timestamptz not null default now()
);

create table if not exists public.event_i18n (
  event_slug text not null,
  lang text not null check (lang in ('en', 'pt')),
  title text not null,
  description text,
  primary key (event_slug, lang)
);

alter table public.calendar_user_lang enable row level security;
alter table public.event_i18n enable row level security;

grant select, insert, update, delete on table public.calendar_user_lang to service_role;
grant select, insert, update, delete on table public.event_i18n to service_role;
