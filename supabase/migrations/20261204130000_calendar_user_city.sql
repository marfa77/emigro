-- City chosen in @emigro_ebot. The app shows only that city.

alter table public.calendar_user_lang
  add column if not exists city text;

alter table public.calendar_user_lang
  drop constraint if exists calendar_user_lang_city_check;

alter table public.calendar_user_lang
  add constraint calendar_user_lang_city_check check (city is null or city in ('porto', 'lisboa'));
