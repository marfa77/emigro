-- «Lived in Russia and Portugal» on the map card. Off for every link made before this: people shared them without it.
alter table public.emigro_country_shares
  add column if not exists show_lived boolean not null default false
  check (kind = 'map' or not show_lived);
