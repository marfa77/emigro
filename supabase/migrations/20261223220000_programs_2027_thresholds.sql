-- 2027 thresholds shown next to the 2026 ones. Eligibility rules stay on 2026 values.
-- Sources: IND (NL), RD 1013/2026 (ES), EY / migration.gv.at (AT); Germany: projected from the 2027 pension ceiling, BMI notice pending.
update emigro_program_requirements set value_text = 'HSM: €5 942/мес. брутто (30+), с 01.01.2027 €6 168; до 30 лет €4 357, с 2027 €4 523; сниженный €3 122, с 2027 €3 241 (выпускники в течение 3 лет / orientation year). EU Blue Card NL — отдельный маршрут: €5 942, с 2027 €6 168; сниженный €4 754, с 2027 €4 935 (выпускники)'
where id = 'ddd86a4f-fce5-443e-8949-6919277f3fc5';
update emigro_program_requirements set value_text = '€50 700/год (общий порог 2026), с 2027 около €53 100; €45 934,20/год, с 2027 около €48 109 — дефицитные профессии (IT, инженерия, медицина и др.), выпускники (<3 лет) и IT-специалисты без диплома (3+ года опыта за 7 лет); для сниженного порога нужно согласие BA'
where id = '34ab34fb-f38f-4ee3-adb0-ba5e41507fe4';
update emigro_program_requirements set value_text = '€55 678/год брутто в 2026, €57 791 с 01.01.2027, с учётом 13-й и 14-й выплат'
where id = '9da0f31a-24db-4bfe-b049-035962d8656c';
update emigro_program_requirements set value_text = '€3 465/мес брутто в 2026, €3 705 с 01.01.2027 (категория Other Key Workers)'
where id = '71a8924c-5905-4727-b5bd-becbaf619f1e';
update emigro_program_requirements set value_text = '€2.442 в 2026, €2.572 с 01.01.2027 (200% SMI mensual; RD 126/2026, RD 1013/2026; критерий UGE/консульств)'
where id = '3ffac552-1353-4f4f-a815-2e5ae4f17607';
update emigro_program_requirements set value_text = '+€916/мес. за первого иждивенца, +€305/мес. за каждого следующего в 2026; с 01.01.2027 около €965 и €322 (75%/25% SMI mensual)'
where id = 'c603323e-de6a-4528-ac0b-c385f010a269';
