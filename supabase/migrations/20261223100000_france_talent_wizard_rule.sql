-- France Talent in the route wizard: €39,582 needs a master's obtained in France or an officially
-- innovative employer; other degrees or experience go through the EU Blue Card at €59,373.
-- Source: service-public F16922, page verified by the administration on 2026-12-21.

update emigro_program_versions
set eligibility_rule = '{"and":[{"==":[{"var":"passport_iso2"},"RU"]},{"==":[{"var":"has_job_offer"},"yes"]},{">=":[{"var":"annual_salary_eur"},39582]},{"or":[{"and":[{">=":[{"var":"annual_salary_eur"},59373]},{"==":[{"var":"fr_talent_basis"},"degree_or_experience"]}]},{"in":[{"var":"fr_talent_basis"},["french_master","innovative_company"]]}]}]}'::jsonb
where id = 'c0000000-0000-4000-8000-000000000010';

update emigro_programs
set summary_en = 'Multi-year residence for employees with a French job offer: €39,582 gross a year with a master''s obtained in France or at an officially innovative company, €59,373 (EU Blue Card) with another degree.',
    summary_ru = 'Многолетний ВНЖ по офферу во Франции: от €39 582 в год с французской магистратурой или в инновационной компании, от €59 373 (голубая карта ЕС) с другим дипломом.'
where id = 'b0000000-0000-4000-8000-000000000007';

update emigro_program_requirements
set value_text = '€39 582/год брутто — с магистратурой, полученной во Франции, или в компании с официальным статусом инновационной; €59 373/год — голубая карта ЕС с другим дипломом (2026)'
where id = '5f45d52c-b4cc-401b-b0a8-e17b071c2253';

insert into emigro_program_requirements (program_version_id, requirement_type, label_en, label_ru, value_text, sort_order)
select 'c0000000-0000-4000-8000-000000000010', 'documents', 'Degree or experience', 'Диплом или опыт',
  'Для €39 582 — master, полученный во Франции (в инновационной компании это условие не названо). Для голубой карты ЕС — 3 года высшего образования или 5 лет сопоставимого опыта, контракт от 6 месяцев', 4
where not exists (
  select 1 from emigro_program_requirements
  where program_version_id = 'c0000000-0000-4000-8000-000000000010' and label_en = 'Degree or experience'
);

update emigro_program_costs
set amount_text = '€350 (2026)'
where id = '51462628-c66a-4855-b4fc-2bd5325a7c0a';

update emigro_program_sources
set raw_excerpt = 'Salarié qualifié : diplôme au moins équivalent au grade de master obtenu en France, rémunération brute annuelle d''au moins 39 582 €. Carte bleue européenne : 59 373 €.',
    last_verified = '2026-12-23'
where id = 'd1eda5bb-4aae-42eb-a950-4aadc733aa3c';

-- Algerians are covered by the 1968 Franco-Algerian agreement and cannot get a Talent card.
update emigro_passport_eligibility
set status = 'ineligible',
    notes_en = 'Algerian nationals are covered by the 1968 Franco-Algerian agreement; the Talent card is not open to them',
    notes_ru = 'Les Algériens relèvent de l''accord franco-algérien de 1968 ; la carte Talent ne leur est pas ouverte'
where id = 'ac8ac1ff-7974-40d6-b10c-1e2dc5571950';

-- Same question as in the hub wizard; shown only from €39,582 (lib/wizard/visibility.ts).
insert into emigro_wizard_questions (module_id, question_key, question_type, label_en, label_ru, help_ru, options, required, sort_order)
select 'e0000000-0000-4000-8000-000000000010', 'fr_talent_basis', 'single',
  'Which of these applies to you?', 'Что из этого про вас?',
  'Для карты Talent с зарплатой от €39 582 в год нужна магистратура, полученная во Франции, или работодатель с официальным статусом инновационной компании. С иностранным дипломом или опытом порог выше: €59 373.',
  '[{"value":"french_master","label_en":"Master''s degree obtained in France","label_ru":"Магистратура получена во Франции"},{"value":"innovative_company","label_en":"Employer has official innovative-company status","label_ru":"Работодатель с официальным статусом инновационной компании"},{"value":"degree_or_experience","label_en":"Other degree (3+ years) or 5 years'' experience","label_ru":"Другой диплом (от 3 лет учёбы) или 5 лет опыта"},{"value":"none","label_en":"None of these","label_ru":"Ничего из этого"}]'::jsonb,
  true, 5
where not exists (
  select 1 from emigro_wizard_questions
  where module_id = 'e0000000-0000-4000-8000-000000000010' and question_key = 'fr_talent_basis'
);
