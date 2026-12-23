-- Programme facts re-checked on 2026-12-23 against official pages.
-- Germany: A1 exemption for spouses (make-it-in-germany.com, family reunification).
-- Estonia: DNV income threshold EUR 3,960/month (e-resident.gov.ee/nomadvisa); e-Residency first
--   applications of RU/BY citizens are not reviewed. The income rule also had a broken operator (">= ").
-- Slovenia: 2x average net salary, October 2026 = EUR 1,710.28 (SURS); s.p. permit needs one year of
--   legal residence (infotujci.si).
-- Hungary: parliament voted on 2026-12-22 to close Guest Investor from 2027-01-01; not yet published.

-- Germany
update emigro_program_requirements
set value_text = 'Обычно нужен A1. Без него обходятся супруги держателей Blue Card и разрешений по § 18a, § 18b, § 19c (2) и § 21 AufenthG'
where id = '87b2c20e-865d-4686-b4d0-38503db13e04';

-- Estonia: Digital Nomad Visa
update emigro_program_versions
set eligibility_rule = '{"and":[{"==":[{"var":"remote_income"},"yes"]},{">=":[{"var":"monthly_income_eur"},3960]}]}'::jsonb
where id = 'c0000000-0000-4000-8000-000000000069';

update emigro_programs
set summary_en = 'Visa D (up to 365 days) or C (up to 90) for remote work for a foreign employer, your own foreign company or clients mostly outside Estonia. Income from €3,960/month over the last 6 months. Not a residence permit, no path to permanent residence. A second visa is possible for up to 6 months (548 days in any 730). Not issued to Russian and Belarusian citizens for remote work.',
    summary_ru = 'Виза D до 365 дней или C до 90 для удалённой работы на иностранного работодателя, свою зарубежную фирму или клиентов в основном за пределами Эстонии. Доход от €3 960 в месяц за последние полгода. Это не ВНЖ, к ПМЖ не ведёт. Возможна вторая виза до полугода (548 дней за любые 730). Гражданам России и Беларуси для удалённой работы не выдают.'
where slug = 'estonia-digital-nomad';

update emigro_program_requirements
set value_text = 'От €3 960 в месяц (€132 в день) за последние 6 месяцев; учитывают все источники дохода, решение индивидуальное'
where id = '6eb8f900-b487-4161-b850-42a71bc7e340';

update emigro_program_sources
set source_url = 'https://www.e-resident.gov.ee/nomadvisa/',
    raw_excerpt = 'Income threshold €3,960 monthly; D €120 / C €90; second DNV up to 6 months; 548/730; not a residence permit.',
    last_verified = '2026-12-23',
    label_en = 'e-Residency — Digital Nomad Visa',
    label_ru = 'e-Residency — виза кочевника'
where id = '7da42f2e-e753-4faf-a46e-c59698632598';

update emigro_passport_eligibility
set notes_en = replace(notes_en, '€4,500', '€3,960'), notes_ru = replace(notes_ru, '€4 500', '€3 960')
where program_version_id = 'c0000000-0000-4000-8000-000000000069' and passport_iso2 in ('UA', 'KZ');

update emigro_corridor_digest_items
set title_en = 'Income €3,960 / 6 months', title_ru = 'Доход €3 960 за 6 месяцев',
    body_en = 'Official threshold: €3,960 a month (€132 a day), all income sources count.',
    body_ru = 'Официальный порог €3 960 в месяц (€132 в день), учитывают все источники дохода.',
    source_url = 'https://www.e-resident.gov.ee/nomadvisa/', last_verified = '2026-12-23'
where corridor_id = 'a0000000-0000-4000-8000-000000000018' and title_en = 'Income €4,500 / 6 months';

update emigro_corridors
set audience_description_ru = 'Навигатор: виза цифрового кочевника (от €3 960 в месяц; для РФ и Беларуси закрыта) и e-Residency с компанией OÜ (не ВНЖ).'
where slug = 'ru-speaking-to-estonia';

update emigro_wizard_questions
set help_en = 'Digital Nomad Visa threshold €3,960/month', help_ru = 'Порог визы кочевника €3 960 в месяц'
where id = 'b3b3015e-d71e-4a6d-b552-ba7ffbd7f314';

update emigro_news_topics set focus_hint_ru = replace(focus_hint_ru, '€4500', '€3960') where key = 'estonia';

-- Estonia: e-Residency is closed to first-time RU/BY applicants
update emigro_passport_eligibility
set status = 'ineligible',
    notes_en = 'First-time applications are not reviewed. Renewal only for earlier card holders with permanent economic activity in Estonia.',
    notes_ru = 'Первые заявления не рассматривают. Новую карту дают только прежним владельцам с постоянной экономической деятельностью в Эстонии.'
where program_version_id = 'c0000000-0000-4000-8000-000000000070' and passport_iso2 in ('RU', 'BY');

update emigro_program_costs
set amount_text = '€150 application (€165 from 1 Jan 2027) + €265 company registration + address/contact person + accountant — often €1.6k–2.8k'
where id = '1b0b4cbb-260b-4694-80d6-738183a242a1';

-- Slovenia: Digital Nomad
update emigro_program_versions
set eligibility_rule = '{"and":[{"==":[{"var":"remote_income"},"yes"]},{">=":[{"var":"monthly_income_eur"},3420]}]}'::jsonb
where id = 'c0000000-0000-4000-8000-000000000066';

update emigro_programs
set summary_en = replace(summary_en, '~€3,200/mo orient 2026', '~€3,420/mo by the October 2026 salary'),
    summary_ru = 'Удалённая работа на компании и клиентов за пределами Словении. Доход от двух средних чистых зарплат, около €3 420 в месяц по данным за октябрь 2026 года. До 12 месяцев без продления, новое заявление через 6 месяцев. К ПМЖ напрямую не ведёт. Семья может подать документы одновременно.'
where slug = 'slovenia-digital-nomad';

update emigro_program_requirements
set value_text = 'Не меньше двух средних чистых зарплат в Словении: около €3 420 в месяц по данным за октябрь 2026 года, сумма меняется вместе со статистикой'
where id = 'b79d0c39-2d49-4684-b4f8-fb59737c4db3';

update emigro_corridor_digest_items
set body_en = 'Monthly funds of at least twice the average net salary: about €3,420 by the October 2026 figure. Check the latest publication.',
    body_ru = 'Не меньше двух средних чистых зарплат: около €3 420 в месяц по данным за октябрь 2026 года. Перед подачей сверьте свежую публикацию.',
    last_verified = '2026-12-23'
where corridor_id = 'a0000000-0000-4000-8000-000000000017' and title_en = 'Means = 2× avg net';

update emigro_corridors
set audience_description_ru = 'Навигатор: цифровой кочевник до 12 месяцев (около €3 420 в месяц), самозанятость s.p. и семья.'
where slug = 'ru-speaking-to-slovenia';

update emigro_wizard_questions
set help_en = 'Digital Nomad threshold about €3,420/month (2× average net salary)',
    help_ru = 'Порог для кочевника около €3 420 в месяц (две средние чистые зарплаты)'
where id = 'eba8d6a5-c6a1-403f-83e3-4a74616f6fe3';

update emigro_news_topics set focus_hint_ru = replace(focus_hint_ru, '€3200', '€3420') where key = 'slovenia';

-- Slovenia: s.p.
update emigro_programs
set summary_en = 'Residence for a sole trader (s.p.) with local and foreign clients. As a rule you first need one year of continuous legal residence in Slovenia; independent professions are exempt. On the simplified regime income tax is about 4% of turnover, social contributions from about €651/month are separate. Leads to permanent residence.',
    summary_ru = 'ВНЖ для предпринимателя (s.p.) с местными и зарубежными клиентами. Обычно сначала нужен год непрерывной легальной жизни в Словении, исключение для независимых профессий. На упрощённом режиме подоходный налог около 4% выручки, взносы от €651 в месяц отдельно. Ведёт к ПМЖ.'
where slug = 'slovenia-self-employed-sp';

update emigro_program_requirements
set value_text = 'Год непрерывной легальной жизни в Словении (кроме независимых профессий), запись s.p. в реестре и словенский адрес'
where id = '4c384e91-9258-4ae0-b6bd-405f8cb394ef';

update emigro_passport_eligibility
set status = 'partial',
    notes_en = 'As a rule, only after one year of continuous legal residence in Slovenia; independent professions are exempt.',
    notes_ru = 'Как правило, только после года непрерывной легальной жизни в Словении. Исключение: независимые профессии.'
where program_version_id = 'c0000000-0000-4000-8000-000000000067';

-- Hungary: Guest Investor is closing
update emigro_programs
set summary_en = 'Closing: on 22 December 2026 parliament voted to end the programme from 1 January 2027 (publication pending). Under the bill, applications filed and paid by 31 December 2026 are decided under the old rules. Terms: €250,000 in a real-estate fund for at least 5 years or a €1,000,000 university donation, card for up to 10 years.',
    summary_ru = 'Программу закрывают: 22 декабря 2026 года парламент проголосовал за отмену с 1 января 2027 года, закон ещё не опубликован. По законопроекту заявления, поданные и оплаченные до 31 декабря 2026 года, рассмотрят по старым правилам. Условия: €250 000 в фонд недвижимости на срок от 5 лет или €1 000 000 вузу, карта до 10 лет.'
where slug = 'hungary-guest-investor';

update emigro_program_requirements
set value_text = 'До 10 лет. По законопроекту о закрытии программы выданные карты действуют до конца срока, но не продлеваются'
where id = 'a89030ef-606d-4b8d-b2f9-d4e50b8d7227';

update emigro_passport_eligibility
set status = 'partial',
    notes_en = 'Closing from 1 January 2027. Under the bill, only applications filed and paid by 31 December 2026 are decided under the old rules.',
    notes_ru = 'Программу закрывают с 1 января 2027 года. По законопроекту по старым правилам рассмотрят только заявления, поданные и оплаченные до 31 декабря 2026 года.'
where program_version_id = 'c0000000-0000-4000-8000-000000000056';

update emigro_corridor_digest_items
set title_en = 'Guest Investor closes from 1 January 2027', title_ru = 'Guest Investor закрывают с 1 января 2027 года',
    body_en = 'Parliament voted on 22 December 2026; publication pending. Under the bill, applications filed and paid by 31 December 2026 follow the old rules, issued cards stay valid but cannot be renewed.',
    body_ru = 'Парламент проголосовал 22 декабря 2026 года, закон ещё не опубликован. По законопроекту заявления, поданные и оплаченные до 31 декабря, рассмотрят по старым правилам, а выданные карты действуют до конца срока без продления.',
    source_url = 'https://oif.gov.hu/en/residence-permit-for-guest-investor', last_verified = '2026-12-23'
where corridor_id = 'a0000000-0000-4000-8000-000000000013' and title_en = 'Guest Investor: fund or €1M donation';

update emigro_wizard_questions
set help_en = replace(help_en, 'use Guest Investor or other status', 'choose another status'),
    help_ru = replace(help_ru, 'Guest Investor или другой статус', 'нужен другой статус')
where question_key = 'relocating_with_spouse' and help_en like 'White Card cannot sponsor spouse%';

update emigro_news_topics
set focus_hint_ru = replace(focus_hint_ru, 'Guest Investor €250k fund', 'Guest Investor closing from 1 Jan 2027')
where key = 'hungary';
