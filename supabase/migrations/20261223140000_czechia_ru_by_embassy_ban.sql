-- Czech embassies treat residence applications of Russian and Belarusian citizens as inadmissible
-- (government regulation 55/2024 Coll., in force since 2024-04-01), except family routes, study for
-- Belarusians with a Russian residence permit, and stays in the interest of the Czech Republic.
-- Source: Czech Embassy in Moscow, mzv.gov.cz/moscow, read on 2026-12-23.

-- Employee Card, EU Blue Card and živnost: closed for both passports.
update emigro_passport_eligibility
set status = 'ineligible',
    notes_en = 'Czech embassies do not accept these applications from Russian and Belarusian citizens (regulation 55/2024). People already living legally in Czechia should check a change of status with the Ministry of the Interior.',
    notes_ru = 'Посольства Чехии не принимают такие заявления от граждан России и Беларуси (постановление № 55/2024). Если вы уже законно живёте в Чехии, уточните смену статуса в МВД.'
where program_version_id in (
    'c0000000-0000-4000-8000-000000000038',
    'c0000000-0000-4000-8000-000000000039',
    'c0000000-0000-4000-8000-000000000042'
  )
  and passport_iso2 in ('RU', 'BY');

-- Study: closed for Russians, open to Belarusians only with a Russian residence permit.
update emigro_passport_eligibility
set status = 'ineligible',
    notes_en = 'Czech embassies do not accept study applications from Russian citizens (regulation 55/2024).',
    notes_ru = 'Посольства Чехии не принимают учебные заявления граждан России (постановление № 55/2024). Если вы уже законно живёте в Чехии, уточните смену статуса в МВД.'
where program_version_id = 'c0000000-0000-4000-8000-000000000041' and passport_iso2 = 'RU';

update emigro_passport_eligibility
set status = 'partial',
    notes_en = 'Only for Belarusians holding a long-term or permanent Russian residence permit; apply at the Czech Embassy in Moscow (regulation 55/2024).',
    notes_ru = 'Только для белорусов с долгосрочным или постоянным ВНЖ в России, подача в посольстве Чехии в Москве (постановление № 55/2024).'
where program_version_id = 'c0000000-0000-4000-8000-000000000041' and passport_iso2 = 'BY';

-- Family reunification stays open as an exception; it is filed only at the embassy in Moscow.
update emigro_passport_eligibility
set notes_en = 'Family reunification is an exception to the ban on applications (regulation 55/2024); apply at the Czech Embassy in Moscow.',
    notes_ru = 'Воссоединение семьи — исключение из запрета на приём заявлений (постановление № 55/2024). Подача в посольстве Чехии в Москве.'
where program_version_id = 'c0000000-0000-4000-8000-000000000040' and passport_iso2 in ('RU', 'BY');
