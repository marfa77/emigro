-- «The rest will take about 150 more years» on the map card.
-- The phone rounds the number before sending it, because the exact one gives the person's age away.
alter table public.emigro_country_shares
  add column if not exists years_left integer
  check (years_left is null or (kind = 'map' and years_left between 1 and 50000));
