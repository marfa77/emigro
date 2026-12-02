# Аудит сателлита Португалии (porto.emigro.online) — декабрь 2026

Дата: 2026-12-01. Режим: только чтение. Гайды, БД и прод не трогались.

**Метод.** Шесть проходов Sonnet параллельно: контент четырьмя группами (89 опубликованных `community_notes` + 9 pillar-гайдов `/ru/guides`), внутренняя перелинковка (живой краул ~240 URL + код), SERP и конкуренты. Потом Opus сверил выводы: ключевые утверждения проверены по первичным источникам (Diário da República, gov.pt, AIMA, seg-social, Finanças) или прямо по данным/живому сайту. Сырые отчёты Sonnet лежат рядом в [`portugal-satellite-audit-2026-12/`](portugal-satellite-audit-2026-12/). В них есть непроверенные и два отброшенных пункта. Источник истины — этот файл.

Статусы:
- **V** — проверено: первичный источник, текст заметки или живой URL.
- **V-press** — подтверждено прессой или вторичным сайтом. Первичный документ не открывался.
- **U** — не проверено. Перед правкой открыть первоисточник.
- **✗** — отброшено при проверке.

---

## 0. Главное за минуту

1. **Поиск почти не приводит людей.** С 27.07 по 01.12 на португальские `/notes` пришло около 17 заходов из Google и Yandex. Основной реферер — Threads. В SERP по 17 ключевым запросам Emigro не найден ни разу. Это поиск из США, не google.ru; Yandex отдал капчу. Значит, рост решают индексируемость, перелинковка и чистота фактов, а не новые фичи. **V** (`site_events`, сырой SERP).
2. **Системный дефект контента.** В заметки попадают обрывки чатов не по теме в виде «На практике: …». Примеры: солнечное затмение 1912 года внутри гайда про семейного врача, WoW и тайфун внутри гайда по аренде. Всего 92 строки «На практике:» в 76 из 89 заметок; часть из них мусор. Вероятная причина в `lib/community-notes/practice-enrichment.ts`: `SPECIFIC_RE` и `CHAT_GROUNDED_RE` считают «конкретикой» любое четырёхзначное число и любой `%`. **V** (текст заметок). Причина — **U**: гипотеза по коду, без прогона.
3. **Пять живых гайдов выпали из sitemap, хаба и related-блоков** из-за `.limit(80)` в `lib/community-notes/queries.ts:118`. Среди них ключевой для AIMA `termo-responsabilidade-podtverzhdenie-zhilya-2026` — одна из немногих страниц с органикой. **V**.
4. **Хаб ссылается на 10 из 60 заметок. Страницы «все гайды» нет.** 30 заметок достижимы только через `/tag/*`, а 110 из 115 тег-страниц — noindex. **V** (10 ссылок на хабе). Остальные цифры из краула.
5. **Устаревшие и неверные правовые факты в ключевых местах.** Гражданство «через 5 лет», сбор за продление €440,20, бесплатные музеи «по воскресеньям», сборы в centro de saúde, Manifestação de Interesse как действующий документ, абоно ~€160. Подробности в §1.
6. **«2027» в title** у десятков заметок, написанных летом 2026 и не обновлённых под 2027. Плюс 9 кластеров дублей: аренда ×6, SNS ×3, банк ×2, SIM ×2, AIMA ×4 и другие.

---

## 1. Проверенные проблемы по влиянию

### P0 — неверный правовой или денежный факт (править первыми)

| # | Страница | Что не так | Как правильно | Статус |
|---|---|---|---|---|
| 1 | `/notes/portuguese-passport-ranking-2026` | «Через 5 лет. Это правило не изменилось.» | Lei Orgânica 1/2026 опубликована 18.05.2026, действует с 19.05.2026. Натурализация: 10 лет для большинства, 7 для CPLP/ЕС. Старый срок остаётся только для заявлений, поданных до вступления закона в силу. [DR](https://diariodarepublica.pt/dr/detalhe/lei-organica/1-2026-1123539996) | V |
| 2 | Pillar `/ru/guides/vnj-portugaliya-d8-d7-grazhdanstvo-2026` | Продление ≈ «€440,20 (€133 + €307,20)» (исправлено 02.12, см. §7) | В [таблице AIMA](https://aima.gov.pt/documents/tabela-de-taxas-e-demais-encargos-a-cobrar-pelos-procedimentos-administrativos.pdf) concessão/renovação временного AR = €114,30 / €85,80 онлайн. Плюс сбор за приём (€133 по вторичным источникам — U). Сам pillar `prodlenie-vnzh…` предупреждает, что €307,20 — не про продление. Pillar сокращать нельзя: нужна Nota fact-check и сноска | V (таблица AIMA), €133 — V-press |
| 3 | `/notes/aima-agora-zapis-2026` | Та же сумма €133 + €307,20 ≈ €440,20 | Как в п. 2 | V |
| 4 | `/notes/free-museums-portugal-changes-2026` | Бесплатно «по воскресеньям и праздникам до 14:00» | С 01.08.2024 действует «Acesso 52»: 52 дня в год, в любой день, для резидентов с NIF. ЕК открыла процедуру нарушения, формат может поменяться к середине 2027. [gov.pt](https://www.gov.pt/noticias/museus-monumentos-e-palacios-com-entrada-gratis-52-dias-por-ano) | V |
| 5 | `/notes/lgoty-s-vnj-kulturnye-mesta-2026` | Бесплатный вход «в любой день по карте ВНЖ» | 52 дня в год, нужен NIF (резидентство фискальное, не карта) | V |
| 6 | `/notes/meditsina-norte-sns-chastnaya-stomatologiya-2026` (hand-guide) | €4,50 за приём у семейного врача | Приём в centro de saúde бесплатный. Сбор берут только за urgência без направления: €14/16/18, потолок €40 | V-press (Montepio, Cofidis; sns.gov.pt не открывался) |
| 7 | `/notes/sns-utente-family-doctor-portugal`, `aima-centro-aristides-de-sousa-mendes-porto-2026`, `kak-otkryt-schet-v-banke-portugalia` | Manifestação de Interesse упомянута как действующий путь или документ | Отменена в июне 2024 (DL 37-A/2024) | V (текст есть). Норма — общеизвестная, DR не открывался |
| 8 | `/notes/abono-prenatal-automatico-portugal-2026` | ~€160 для 1-го эшелона, «полностью автоматически» | 2026: €190,98 / 161,65 / 132,07 / 88,43 ([Guia Prático SS](https://www.seg-social.pt/ptss/pssd/documento/cmc20h6d800pqkl2y3q3ur06i)). По gov.pt беременная должна разрешить передачу справки в SNS 24 и принять предложение в Segurança Social Direta | V (суммы), процедура — V-press |
| 9 | `/notes/car-child-safety-rules-portugal-2026` | Детектор присутствия ребёнка обязателен с 07.07.2026 | В этапе GSR2 (Reg. 2019/2144) на июль 2026 этого нет: там ADDW и AEB для пешеходов и велосипедистов. Child presence detection — критерий Euro NCAP | U (EUR-Lex не открывался; вывод Sonnet совпадает со знанием Opus) |
| 10 | `/notes/sns-registration-changes-2026` | Atestado de residência подан как «главное изменение 2026» | Это давний путь регистрации без ВНЖ. Изменения в 2026 не найдено | U |

### P1 — устаревшее, без источника, противоречит самому себе

| # | Страница | Проблема | Статус |
|---|---|---|---|
| 11 | `arenda-kvartiry-braga-porto-guide`, `how-to-rent-apartment-north-portugal-2026` | Предоплата «2–3 мес.» и «4–12 мес.» подана как рыночная норма без оговорки о законе. По действующей редакции (Mais Habitação, Lei 56/2023): caução не больше 2 рент, предоплата не больше 2 рент. Реформа «до 3 рент» прошла первое чтение, но не вступила в силу. Нужна Nota: что можно законно, а что просят на практике | V-press (DECO, financialoptions); консолидированный CC art. 1076 не открывался |
| 12 | `arenda-kvartiry-braga-porto-guide` | «Imposto do Selo 10% платите вы». Плательщик — арендодатель | V-press / знание Opus; CIS не открывался |
| 13 | Все гайды по аренде | Нет коэффициентов индексации: 2026 — 1,0224, **2027 — 1,0256** (Aviso INE, DR 01.10.2026), хотя в title стоит «2027» | V-press (Público, DECO, APCMC) |
| 14 | `arrendamento-jovem-porto-2026` | Нет ни слова о Porta 65 Jovem | V (текста нет). Параметры программы — U |
| 15 | `ciple-guide-2026` (hand-guide) | Не учтён закон 1/2026 и альтернатива через курс A2. SEF упомянут как действующий. «2027» в title | V (Lei Orgânica 1/2026), остальное по тексту |
| 16 | `kak-otkryt-bankovskiy-schet-portugalia-2026` | Закрытие счетов россиян в CGD с 14.08.2026 названо «слухами из чата». Пресса это подтверждает; официального заявления CGD не найдено. Формулировка: «по данным прессы (июнь 2026), CGD уведомляла…» | V-press |
| 17 | `kak-otkryt-schet-v-banke-portugalia` | Дубль канонического банковского гайда; в теле сбой Revolut и чужие события | V |
| 18 | `estonia-russia-border-closure-impact-2026` | «Конец ноября 2025». По заявлению МИД Эстонии (пресса) все пункты пропуска закрываются с 01.12.2026 | V-press |
| 19 | `portugal-spain-border-control-proposal-2026` | «До 60 дней» как лимит временного контроля. Обновлённый Шенгенский кодекс (Reg. 2024/1717) даёт больше | U |
| 20 | `doverennost-i-zvonki-v-rf-iz-portugalii` | Советует Skype Out; Skype закрыт в мае 2025 | V (общеизвестно) |
| 21 | `portugal-justice-system-fines-2026` | В meta description «BOE» — это испанский вестник | V |
| 22 | `maternity-care-law-change-portugal-2026` | «Парламент одобрил в 2025». На деле это Lei 57/2026 от 24.08.2026 (DR 163/2026), изменения к Lei 33/2025 | V ([DR](https://diariodarepublica.pt/dr/detalhe/lei/57-2026-1161149390)) |
| 23 | `utente-sns-permanente-guia-norte` | «Временный utente действует год» и тут же «номер на всю жизнь» | V (противоречие в тексте) |
| 24 | `zamena-voditelskih-prav-portugaliya-2026` (hand-guide) | Два разных «официальных» срока: 60 дней и 2 недели. С 21.01.2026 обмен только онлайн — подтверждено. «DL 114/2026» найти не удалось | Онлайн — V-press (IMT Madeira); DL 114/2026 — U |
| 25 | `kindergarten-choice-braga-porto-2026` | Только частные цены €350–600, нет Creche Feliz (бесплатные creche) | U (детали программы 2026) |
| 26 | `apostille-notaries-portugal-2027` | Нет оговорки, что нотариусы апостилируют не всё (акты судов и прокуратуры — нет). Portaria 452/2026/1 от 12.10.2026 существует, её предмет не открыт | U |
| 27 | `banco-de-portugal-deposit-comparator-2026` | Ставка 1,48% устарела, сервис описан как «запущен» | U |
| 28 | `ipoteka-portugal-stavki-rastut-2026` vs `kupit-kvartiru-portugaliya-norte-2026` | Противоречат друг другу: 2,85–3,1% против 3,5–4,5%. «Стресс-тест +3%» без источника. В гайде покупки нет IMT, IS и IMI | V (противоречие), цифры — U |
| 29 | `arenda-portugal-shum-i-kholod-2026` vs `shum-remont-sosedi-portugal-2026` | Тихие часы 22:00–07:00 против 23:00–07:00. Ночной период по RGR — 23:00–07:00 | V (противоречие), норма — знание Opus |
| 30 | `festivali-portugalii-2026-muzyka-porto-norte` | Весь календарь 2026 в прошлом | V |
| 31 | `put-santyago-porto-camino-portugues-2026` | Title «2027», но про Святой год Иакова 2027 ни слова | V (по тексту) |
| 32 | `vina-vinodelni-norte-douro-vinho-verde-2026` | «Vinho Verde — DOC Minho». DOC называется Vinho Verde, Minho — IGP | V (знание Opus) |
| 33 | `narkotiki-portugaliya-norte-zakon-mify-2026` | Нет Lei 55/2023 (изменение Lei 30/2000), нет ссылок на закон | U |
| 34 | Pillar-гайды с «2027» в title | Внутри цифры 2026. RMMG 2026 = €920 (DL 139/2025). С 2027 запланировано €970 (трёхстороннее соглашение) → ориентир D7 ≈ €970, D8 ≈ €3 880. Порог 2027 не публиковать, пока не вышел декрет | V (920); 970 — V-press |
| 35 | `d7-vs-digital-nomad-visa-sravnenie` | «D7 без права работать… нарушение условий визы» без основания | U |

**Отброшено (✗):**
- «10 лет *непрерывного*» в pillar-гайдах про гражданство: такой формулировки в текстах нет. Сам вывод о подсчёте «seguidos ou interpolados» верен и пригодится при апдейте.
- «Расхождение 18.05 и 19.05» в pillar-гайдах: «поданные до 18.05 включительно» и «в силе с 19.05» не противоречат друг другу.

### P2 — структура и SEO

- **«2027» в title** без апдейта тела. По БД это 20+ заметок: Camino, клубы, новостройки, Matosinhos, регионы, покупка, аренда, portagens, консульство, паспорт, климат, земля, Porto vs Braga, электромобиль, машина, школы, интернет, CIPLE, льготы, жёлтые страницы, питомцы. У части hand-guide TS переопределяет title на «2026» (безвредно). Правило: «2027» только после апдейта цифр. До февраля в title процедурных заметок держать «2026». **V**.
- **Нет Nota Emigro (fact-check)** почти нигде: 4 из 89 заметок содержат строку «fact-check». **V**.
- **Новости с истёкшим сроком:** закрытие Cais do Sodré (август), жара, забастовка, граница Алгарве, министр Невеш, рейтинг паспортов, сезон студенческой аренды. Каждую либо вливать в evergreen-гайд с 301, либо ставить noindex. **V**.
- **Лиссабон на Porto-сателлите:** `arenda-lissabon-do-podpisi`, `arenda-kvartiry-lisbon-pervyi-mesyac-2026`, `lisbon-metro-cais-sodre-closure-august-2026`. По правилу §11 онбординга Лиссабон на сателлит не протекает. Решение: слить два лиссабонских гайда в один либо отдать их на www. **V**.
- **Не по теме:** `short-term-space-rental-braga-porto` (аренда зала под мастер-класс) — тонкая и не про релокацию. **V**.

---

## 2. Кластеры дублей: что канон, что слить

Слияние: тело донора уходит в канон как раздел, не выжимкой. Донор отдаёт 301 или 308 через `ARCHIVE_SLUGS`, как уже сделано для 24 slug.

| Кластер | Канон | Влить и перенаправить |
|---|---|---|
| Аренда Порту/Брага | `arenda-dolgosrok-porto-braga-2026` | `arenda-kvartiry-braga-porto-guide`, `how-to-rent-apartment-north-portugal-2026`, `arenda-braga-sever-portugalii`, `arenda-studenty-braga-guimaraes-2026`, `mercado-imobiliario-2026-impacto-arrendamento`. `arrendamento-jovem-porto-2026` переписать в страницу «Porta 65 Jovem». `arenda-recibos-irs-portugal-2026` оставить отдельно (свой запрос) |
| Шум и холод | `klimat-norte-…` + `shum-remont-sosedi-portugal-2026` | Разделить `arenda-portugal-shum-i-kholod-2026` между ними; `iva-climatizacao-portugal-2026` → в климат |
| SNS / utente | `sns-utente-family-doctor-portugal` | `sns-registration-changes-2026`, `utente-sns-permanente-guia-norte`. Хабом медицины остаётся `meditsina-norte-…` |
| AIMA запись | `aima-agora-zapis-2026` | `aima-reschedule-portugal-2026`, `greve-geral-portugal-aima-2026`, `aima-centro-aristides-de-sousa-mendes-porto-2026` |
| AIMA продление/статус | Pillar `/ru/guides/prodlenie-vnzh-portugaliya-aima-2026` (www); satellite-slug уже 308 | `polet-bez-karty-vnzh-aima-portugalia`, `aima-residence-card-sent-abroad-2026` → в раздел сателлита про карту. Тема `aima-agora` — «запись», не «продление», чтобы не каннибализировать pillar |
| Банк | `kak-otkryt-bankovskiy-schet-portugalia-2026` | `kak-otkryt-schet-v-banke-portugalia`, `banco-de-portugal-deposit-comparator-2026` |
| SIM | `sim-card-portugal-guide-2026` | `sim-card-portugal-norte-guide-2026` |
| Питомцы | `pets-in-north-portugal-guide` | `pets-civil-protection-portugal-2026` (врезка про новый закон). `poterya-pitomtsa…` отдельно |
| Авто-безопасность | `mashina-portugaliya-kupit-arenda-import-2026` | `car-child-safety-rules-portugal-2026`, `novye-pravila-bezopasnosti-avto-portugalia-2026` |
| Беременность | Новый evergreen «Беременность и роды в Португалии» | `abono-prenatal-automatico-portugal-2026`, `maternity-care-law-change-portugal-2026` |
| Музеи | `lgoty-s-vnj-kulturnye-mesta-2026` | `free-museums-portugal-changes-2026` |
| Граница | Один evergreen «Граница и въезд» или noindex | `algarve-border-control-news-2026`, `portugal-spain-border-control-proposal-2026`, `estonia-russia-border-closure-impact-2026` |
| Апостиль/доверенность | Один гайд «Документы для РФ из Португалии» | `apostille-notaries-portugal-2027`, `doverennost-i-zvonki-v-rf-iz-portugalii` |
| Мастера | `poisk-mestnyh-uslug-portugaliya-2026` | `beauty-services-braga-porto-2026` |
| Первый месяц | www pillar `pervye-30-dnej-v-portugalii-2026` vs `pervyj-mesyac-portugaliya-checklist` | Развести интент: pillar = маршрут по визам, сателлит = чеклист Порту. Перекрёстные ссылки. Либо 308, как с prodlenie |
| Termo | — | Один термин описан как два разных документа: подтверждение жилья (`termo-responsabilidade…`) и приглашение (`turist-visa…`). Добавить оговорку в обе заметки |

Итог: 89 → примерно 60–65 сильных заметок без потери текста.

---

## 3. Перелинковка: список правок

Всё проверено краулом Sonnet; пункты со сноской V перепроверены Opus.

**P0 — маленькие правки кода**
1. Убрать или поднять `.limit(80)` в `fetchPublishedCommunityNotesFromDb` (`lib/community-notes/queries.ts:118`), добавить сортировку с tie-break по id. Вернёт в sitemap, хаб и related пять живых гайдов: `termo-responsabilidade-podtverzhdenie-zhilya-2026`, `ciple-guide-2026`, `lgoty-s-vnj-kulturnye-mesta-2026`, `poterya-pitomtsa-portugaliya-gid-2026`, `poisk-mestnyh-uslug-portugaliya-2026`. **V** (200 live, 0 в sitemap). После слияний из §2 опубликованных станет около 65, но лимит всё равно убрать.
2. Индексируемая страница «Все гайды по Португалии», сгруппированная по темам: ВНЖ/AIMA, NIF и налоги, банк, жильё, медицина, школы, авто, быт, культура. Ссылка из шапки и тела хаба. Сейчас хаб ведёт на 10 заметок (**V**).
3. Ссылки на редиректы: `/ru/community` и `/ru/privacy` на porto (~248 ссылок, 301 на www — **V**) заменить прямыми www-URL. В related у `aima-agora` вести сразу на www pillar. Убрать архивный `festivali-…` из `EDITORIAL_PATHS`.
4. Семь www-гайдов ссылаются на legacy `portugal.emigro.online` (~28 ссылок, каждая 301 — **V** grep). Заменить на `porto.emigro.online`.

**P1**

5. Сателлит ссылается только на 1 pillar из 9. Нужны тематические CTA:
   - AIMA → `prodlenie-vnzh`;
   - CIPLE и паспорт → три pillar-гайда о гражданстве;
   - NIF и жёлтые страницы → `registratsiya-kompanii`;
   - первый месяц → `pervye-30-dnej`.

   Анкор «Pillar-гид ВНЖ 2026» заменить на человеческий.
6. `/ru/portugal` и digest должны ссылаться на все 9 pillar-гайдов; `registratsiya-kompanii` сейчас без входящих ссылок.
7. Связать недвижимость и гайды. На `/doma`, `/novostroyki` и их детальных страницах — блок «Читайте также»: покупка, аренда, районы, Matosinhos, земля, NIF. Обратные контекстные ссылки — из этих гайдов. На шаблон события и `/calendar` — 2–3 ссылки на базовые гайды (NIF, банк, аренда, первый месяц). Сейчас связь только через меню.
8. Машинный кластер (`mashina`, `platnye-dorogi`, `zamena-voditelskih-prav`, `elektromobil`) лежит на 4–5 кликах от хаба. Подтянуть до ≤ 2.
9. Теги:
   - склеить латиницу и кириллицу (`arenda`/`аренда`, `school`/`школа`);
   - не генерировать страницы для тегов с одной заметкой (81 из 115);
   - `/tag/<несуществующий>` отдаёт 200 вместо 404 (**V**);
   - на заметке 3–5 чипов, и только на индексируемые теги.

**P2**

10. Календарь:
    - 22 футбольных матча `liga-*` (~340 символов текста) индексируются (**V**: 22 в sitemap, 200) — поставить noindex;
    - прошедшие события через 7–14 дней — 410 или 301 на раздел, а не 200 + noindex;
    - добавить `lastmod`;
    - 86 событий без входящих ссылок — расширить списки на датах;
    - `?when=`, `?tag=` и `/ics` — nofollow.
11. Legacy-хост и архивный slug сейчас дают 2 хопа; нужен один.
12. `/novostroyki/sravnit`: canonical и hreflang.

Каноникалы, hreflang (self + x-default), https на porto — чисто. Цепочек 301→301 на porto нет. Анкоров «подробнее» и «здесь» нет.

---

## 4. Контентные пробелы (страниц нет, slug проверены)

Приоритет — спрос × слабость выдачи × близость к продукту (Порту/Норте). Выдачу собрал Sonnet в US-регионе: это ориентир, не позиция в google.ru.

| # | Тема | Целевой запрос | Почему можно взять | Приоритет |
|---|---|---|---|---|
| 1 | Гражданство Португалии по новому закону | «гражданство Португалии 2026 новый закон», «10 лет гражданство Португалия» | Агентства спорят о датах; первоисточник DR есть (Lei Orgânica 1/2026). На сателлите страницы нет. Pillar на www есть, но он про ARI — нужен общий pillar или раздел | P1 |
| 2 | NISS / Segurança Social | «NISS Португалия как получить» | На русском почти пусто. С сентября 2026 иностранцы могут запросить NISS онлайн (по gov.pt — U) | P1 |
| 3 | Первая декларация IRS нового резидента | «IRS Португалия первая декларация», «Anexo J» | Сезон март–июнь; на русском только anchorless. Опубликовать до февраля | P1 |
| 4 | Atestado de residência (Junta de Freguesia) | «atestado de residência» | На русском нет; нужен для AIMA и SNS | P1 |
| 5 | Стоимость жизни в Порту и Браге | «стоимость жизни Порту 2027» | В выдаче средние по стране от агентств | P1 |
| 6 | Pillar «Жизнь в Порту» | «жизнь в Порту отзывы», «переезд в Порту» | Выигрывает история T—Ж 2023 года с ценами 2022 | P1 |
| 7 | Порту vs Лиссабон (vs Брага) | «Порту или Лиссабон» | Сравнения поверхностные, без таблиц | P1 |
| 8 | IFICI / NHR для обычного релоканта | «IFICI», «NHR 2026» | Только продающие страницы. Первоисточник: [FAQ Finanças](https://info.portaldasfinancas.gov.pt/pt/apoio_contribuinte/questoes_frequentes/Pages/faqs-00643.aspx), ставка 20% | P2 |
| 9 | IRS Jovem для иностранцев | «IRS Jovem» | На русском пусто | P2 |
| 10 | Работа и поиск работы в Порту | «работа в Порту для русских» | Агентства | P2 |
| 11 | Курсы португальского: PLA и школы Порту | «курсы португальского Порту бесплатно» | Списка по Порту нет. Связка с Prep2Go (CIPLE) | P2 |
| 12 | Коммуналка: EDP, газ, вода, потенция, ERSE | «электричество Португалия договор» | Тонко, про воду ничего | P2 |
| 13 | Признание диплома | «нострификация диплома Португалия» | В топе статья 2018 года | P2 |
| 14 | CRUE для семьи гражданина ЕС | «CRUE Португалия» | Одна русская страница | P2 |
| 15 | Representante fiscal | «representante fiscal NIF» | Раздел в NIF-гайде, не отдельная заметка | P2 |
| 16 | Porta 65 Jovem | «Porta 65» | Переписать `arrendamento-jovem` | P3 |
| 17 | Пенсии и налог на иностранную пенсию, СИДН РФ–PT | — | — | P3 |
| 18 | Мусор и ecopontos в Порту (Lipor) | — | Выдача пустая, спрос низкий | P3 |

**Чего нет ни у кого и что делает ресурс лучшим:**
- штамп «проверено DD.MM.YYYY» со ссылкой на первоисточник у каждой цифры — это и есть Nota Emigro;
- данные по Порту: офисы AIMA и Finanças, очереди, сборы;
- сравнение «сам или через посредника» с ценой;
- калькуляторы порогов D7/D8 и первой IRS (рост на паузе до ~января — после заморозки);
- трекер волн продления AIMA.

---

## 5. План на 4–6 недель

Заморозка новых фич действует примерно до середины января 2027. Ниже только контент и мелкие правки кода, которые чинят индексацию. Календарь сейчас переделывает другая сессия — его код (п. 10 §3) не трогать до её шипа. Каждый шип по обычному порядку: `npm run deploy:check` → один push → живой URL.

**Неделя 1 (2–7 дек) — остановить ошибки**
- P0 из §1 (пп. 1–10): Nota Emigro (fact-check) со ссылкой на DR, AIMA или seg-social. В pillar-гайдах — только Nota и сноски, без сокращений.
- Починить фильтр «На практике» (`practice-enrichment.ts`): ни один год или число не должны засчитываться как «конкретика» сами по себе; добавить тематическую проверку. Прогнать по 76 заметкам; строки не по теме вычистить через `repair-note` или миграцию данных (сначала dry-run).
- Убрать `.limit(80)` (§3 п. 1).

**Неделя 2 (8–14 дек) — индексируемость и ссылки**
- Страница «Все гайды» (§3 п. 2), ссылки на редиректы и legacy-хост (§3 пп. 3–4).
- Title: вернуть «2026» в заметки, где цифры не обновлены. «2027» ставить только вместе с апдейтом под RMMG 2027 после декрета.
- Noindex или слияние истёкших новостей (§1 P2).

**Неделя 3 (15–21 дек) — слияния**
- Кластеры §2: аренда, SNS, банк, SIM, AIMA-запись, музеи, питомцы. Тексты переносить целиком, 308 через `ARCHIVE_SLUGS`.
- Аренда: коэффициент 2027 = 1,0256, Nota о лимитах caução и предоплаты и о статусе реформы.

**Неделя 4 (22 дек – 4 янв) — связность**
- CTA сателлит ↔ pillar-гайды, `/ru/portugal` → все 9 pillar (§3 пп. 5–6).
- Связка `/doma` и `/novostroyki` ↔ гайды (§3 п. 7), машинный кластер ближе к хабу, гигиена тегов.

**Недели 5–6 (5–18 янв) — пробелы с наибольшей отдачей и январский проход**
- Январский проход по годам и порогам: RMMG 2027 (ожидается €970 — сверить с декретом), D7/D8, IAS 2027, коэффициент аренды, IRS-таблицы 2027.
- Новые гайды из §4: №3 «Первая IRS» — к сезону; №1 «Гражданство по Lei Orgânica 1/2026» — общий pillar или раздел; №2 NISS; №4 Atestado. Каждый по §8 онбординга: `official_sources ≥ 3`, `quick_answer`, Nota, CTA (Prep2Go на CIPLE, Assist на «следующий шаг»).
- После шипа: IndexNow (`npm run seo:indexnow`), переобход в GSC и Вебмастере.

**Метрика успеха.** Заходы из поиска на porto `/notes` в `site_events`: сейчас ~4 в месяц. Цель на конец января — рост в разы, первые позиции по long-tail (termo, atestado, NISS, representante fiscal). Через 3–4 недели после правок сверить в GSC через API, не через админку.

---

## 6. Что осталось непроверенным

- Yandex-выдача: капча, обход не делался. Wordstat не открывали.
- Сайты AIMA и vistos.mne.gov.pt отдавали Sonnet ошибки сертификата. Сбор €133 за приём и детали D8 сверены только по вторичным источникам.
- EUR-Lex (GSR2), консолидированный Código Civil art. 1076, CIS (Imposto do Selo), Lei 30/2000 с поправками, DL 114/2026, предмет Portaria 452/2026/1 — не открывались. Помечены U.
- Причина мусорных строк «На практике» — гипотеза по коду, без прогона на тестовом сигнале.
- Сырые отчёты Sonnet (папка рядом) содержат ещё ~40 мелких пунктов P2/P3 по title/meta и построчные таблицы по каждой заметке. Они не перепроверялись построчно.

**Первоисточники, которые открывались или цитировались при проверке:**
- [Lei Orgânica 1/2026 (DR)](https://diariodarepublica.pt/dr/detalhe/lei-organica/1-2026-1123539996)
- [Acórdão TC 1133/2025](https://www.tribunalconstitucional.pt/tc/acordaos/20251133.html)
- [DL 85-B/2025 (DR)](https://diariodarepublica.pt/dr/detalhe/decreto-lei/85-b-2025-923131698)
- [Таблица сборов AIMA](https://aima.gov.pt/documents/tabela-de-taxas-e-demais-encargos-a-cobrar-pelos-procedimentos-administrativos.pdf)
- [RMMG 2026 = €920 (gov.pt)](https://portugal.gov.pt/pt/gc25/comunicacao/noticias/governo-aumenta-salario-minimo-para-920-euros-em-2026)
- [Acesso 52 (gov.pt)](https://www.gov.pt/noticias/museus-monumentos-e-palacios-com-entrada-gratis-52-dias-por-ano)
- [Abono pré-natal 2026 (seg-social)](https://www.seg-social.pt/ptss/pssd/documento/cmc20h6d800pqkl2y3q3ur06i)
- [Lei 57/2026 (DR)](https://diariodarepublica.pt/dr/detalhe/lei/57-2026-1161149390)
- [IFICI FAQ (Finanças)](https://info.portaldasfinancas.gov.pt/pt/apoio_contribuinte/questoes_frequentes/Pages/faqs-00643.aspx)
- Коэффициент аренды 2027 — [DECO](https://www.deco.proteste.pt/dinheiro/arrendamento/noticias/rendas-aumentam-2-56-por-cento-2027) (Aviso INE в DR не открывался)
- Реформа аренды — [DECO](https://www.deco.proteste.pt/dinheiro/arrendamento/noticias/arrendamento-revisao-lei-preve-fim-limite-rendas-agiliza-despejos)
- Taxas moderadoras — [Montepio](https://www.montepio.org/?p=73186)
- CGD — [Mail.ru Finance](https://finance.mail.ru/article/krupnejshij-bank-portugalii-predupredil-rossiyan-o-zakrytii-schetov-69213117/)
- Эстония — [RBC](https://www.rbc.ru/rbcfreenews/6af9e5338769276e36048781)

---

## 7. Неделя 1 — выполнено (2026-12-02)

Одобрено Павлом («Да, запускай»), передано из сессии календаря.

**Fact-check (Nota Emigro + исправление неверной фразы с пометкой «Fixed» в Nota)** — скрипт `npm run portugal:factcheck-notas-2026-12` (dry-run по умолчанию; бэкап строк до записи сделан):

| P0 | Где | Что сделано |
|---|---|---|
| 1 | `portuguese-passport-ranking-2026` (БД) | 10/7 лет по Lei Orgânica 1/2026 вместо «5 лет, не изменилось»; Nota со ссылкой на DR |
| 2 | Pillar `vnj-portugaliya-d8-d7-grazhdanstvo-2026` | Только Nota и сноска (без сокращений): €133 + €114,30 = €247,30, онлайн €185,60; `date_modified` 2026-12-02 |
| 3 | `aima-agora-zapis-2026` | Живая версия в БД суммы не содержала. Исправлен hand-guide TS (иначе ошибка вернулась бы при републикации), curated practice в `practice-enrichment.ts` и правило `lib/guides/volatile-factcheck.ts`, которое само предлагало €440,20 |
| 3a | `pervyj-mesyac-portugaliya-checklist` (БД + TS) | Найдена та же ошибка €440,20 → исправлено, Nota |
| 4 | `free-museums-portugal-changes-2026` (БД) | Acesso 52 вместо «воскресенья до 14:00»; Nota со ссылкой на gov.pt |
| 5 | `lgoty-s-vnj-kulturnye-mesta-2026` (БД) | Acesso 52, нужен NIF; Nota |
| 6 | `meditsina-norte-…` | Живая версия в БД уже верна. Исправлен hand-guide TS (€4,50 → бесплатно, сбор только за urgência без направления) |
| 7 | `sns-utente-family-doctor-portugal`, `aima-centro-…`, `kak-otkryt-schet-v-banke-portugalia` (БД) | MI отменена DL 37-A/2024; Nota со ссылкой на AIMA |
| 8 | `abono-prenatal-automatico-portugal-2026` (БД) | Суммы 2026 (190,98 / 161,65 / 132,07 / 88,43 €) и двухшаговая процедура (SNS 24 + Segurança Social Direta); Nota |
| 9 | `car-child-safety-rules-portugal-2026` | **Не тронуто.** EUR-Lex/Комиссия подтверждают ADDW с 07.07.2026, но ни подтвердить, ни опровергнуть обязательность child presence detection по первичному источнику не удалось |
| 10 | `sns-registration-changes-2026` | **Не тронуто.** Изменение 2026 в правилах RNU есть (Despacho 3118/2026, про не проживающих граждан PT), но про atestado de residência подтверждения нет |

Статус п. 2–3 повышен до **V**: [таблица AIMA с 01.03.2026](https://aima.gov.pt/documents/tabela-de-taxas-e-demais-encargos-a-cobrar-pelos-procedimentos-administrativos.pdf) открыта: строка 1 a) receção e análise €133,00 / €99,80 (в т.ч. «Renovação de AR Temporária»), 1 c) art. 75.º/1 concessão ou renovação €114,30 / €85,80; €307,20 — 1 b) pedido de dispensa de visto consular.

**Не тронуто сознательно:** банки Threads (`lib/threads/banks/*.json`) тоже содержат €440,20 — это ферма, правится только из farm HQ.

**Мусорные строки «На практике»:** фильтр в `practice-enrichment.ts` больше не считает голый год, число или % «конкретикой» и требует совпадения с темой (slug, title, заголовки разделов). Автоматическая тема-проверка на старых данных слишком грубая (1 211 из 1 959 строк), поэтому чистка шла по ручному разбору: 4 прохода Sonnet предложили 236 строк, Opus прочитал все и оставил 11 по теме. Удалено **225 строк в 33 заметках** (`npm run portugal:clean-offtopic-practice`, сначала dry-run, бэкап всех 100 строк PT до записи).

**Лимит:** `.limit(80)` убран, кэш-ключ списка обновлён.

**Поправка к аудиту (2026-12-02).** Субагенты считали «живыми» все строки БД со `status=published`, но около 30 из них уже стоят в `ARCHIVE_SLUGS` (`lib/community-notes/editorial-filter.ts`) и отдают 308 через `PORTUGAL_ARCHIVED_NOTE_REDIRECTS` (`next.config.mjs`). Из P0 это `portuguese-passport-ranking-2026` (п. 1), `free-museums-portugal-changes-2026` (п. 4), `aima-centro-aristides-de-sousa-mendes-porto-2026` (часть п. 7), `abono-prenatal-automatico-portugal-2026` (п. 8), `car-child-safety-rules-portugal-2026` (п. 9) и `sns-registration-changes-2026` (п. 10). Правки в них безвредны, но читатель их не увидит: редирект уводит на канон. Живые и видимые правки недели 1: pillar ВНЖ, `pervyj-mesyac-portugaliya-checklist`, `lgoty-s-vnj-kulturnye-mesta-2026`, `sns-utente-family-doctor-portugal`, `kak-otkryt-schet-v-banke-portugalia`, а также hand-guide TS. Кластеры дублей из §2 перед слиянием сверяются с `ARCHIVE_SLUGS`: уже архивные не трогаем.

## 8. Недели 2–4 — выполнено (2026-12-02)

Одобрено Павлом: «Неделя 2: страница «Все гайды» и вернуть «2026» в заголовки. Неделя 3: слить дубли. Неделя 4: связать сателлит с опорными гайдами». Каждая неделя — отдельный push после зелёного `deploy:check`.

**Неделя 2** (d87c748e)
- `porto.emigro.online/guides`: все живые заметки по 12 темам (`lib/satellite/portugal-guide-groups.ts`, группировка по slug). Ссылки из шапки, тела хаба и sitemap.
- Хаб и «Следующий полезный шаг» больше не ведут на архивные slug (308). `festivali` и `prodlenie` убраны из `EDITORIAL_PATHS`; в маршруте AIMA вместо `prodlenie` — `polet-bez-karty`.
- «Все сообщества Emigro» на сателлите ведёт сразу на www, без 301.
- 7 www-гайдов: `portugal.emigro.online` → `porto.emigro.online`.
- «2027» → «2026» в title, seo_title и seo_description у 34 живых заметок (`npm run portugal:titles-year-2026`, dry-run → write → повторный dry-run = 0).
- `short-term-space-rental-braga-porto` (разовый запрос площадки) → архив, 308.

**Неделя 3** (015fa33e)
- 11 доноров влиты целиком в 9 канонов (`npm run portugal:merge-duplicates-2026-12`, бэкап всех 100 строк PT до записи). Каждый донор даёт канону вводный раздел со своим заголовком (quick_answer + key_takeaways), затем все свои разделы, новые FAQ и ссылки. Пропущены только шаблонные вступления словарей, когда у канона уже есть словарь: термины всё равно рисуются из словаря.
  - Аренда: `arenda-kvartiry-braga-porto-guide`, `how-to-rent-apartment-north-portugal-2026`, `arenda-braga-sever-portugalii`, `arenda-studenty-braga-guimaraes-2026` → `arenda-dolgosrok-porto-braga-2026`.
  - `utente-sns-permanente-guia-norte` → `sns-utente-family-doctor-portugal`.
  - `aima-reschedule-portugal-2026` → `aima-agora-zapis-2026`.
  - `aima-residence-card-sent-abroad-2026` → `polet-bez-karty-vnzh-aima-portugalia` (заметка про карту).
  - `kak-otkryt-schet-v-banke-portugalia` → `kak-otkryt-bankovskiy-schet-portugalia-2026`.
  - `sim-card-portugal-norte-guide-2026` → `sim-card-portugal-guide-2026`.
  - `beauty-services-braga-porto-2026` → `poisk-mestnyh-uslug-portugaliya-2026`.
  - `arenda-portugal-shum-i-kholod-2026` разделён: шум → `shum-remont-sosedi-portugal-2026`, тёплая квартира → `klimat-norte-…`.
- Влитый текст сохранён в `lib/community-notes/guides/merged-duplicates-2026-12.json`. TS hand-guide каноны (аренда, AIMA, банк, климат) его подмешивают, поэтому републикация не сотрёт слияние.
- Аренда, Nota: **art. 1076.º Código Civil открыт** (ред. Lei 24-D/2022): antecipação ≤ 2 месяца по письменному соглашению, caução ≤ 2 рент. Реформа «до 3 рент» не в силе (Soft). Коэффициент 2027 = 1,0256 (press). Исправлен влитый FAQ «предоплата по закону до 3 месяцев».

**Неделя 4**
- Блок «Опорные гайды по Португалии» на `/ru/portugal`: все 9 pillar (`lib/portugal/pillar-guides.ts`).
- На заметках сателлита блок «Подробнее по теме»: AIMA → продление; CIPLE, паспорт, льготы → 3 гайда о гражданстве; NIF, жёлтые страницы, банк → регистрация компании; первый месяц → первые 30 дней. Жилищные заметки ведут на `/novostroyki` и `/doma`.
- `/novostroyki`, `/doma` и их детальные страницы: «Читайте также» → 6 жилищных гайдов.
- Анкор «Pillar-гид ВНЖ 2026» → «Подробный гид по ВНЖ».
- Хаб: маршрут 06 «Машина и дороги» — 4 заметки авто-кластера в 1 клике.
- Теги: алиасы кириллица → латиница (аренда, школа, жильё, машина, новостройка). Тег без живых заметок → 404. Prebuild только тегов с 2+ заметками. На заметке до 5 чипов и только на такие теги. Архивные заметки на страницах тегов не показываются.
- «2027» → «2026» в title, seo_title и seo_description 8 pillar-гайдов (только frontmatter, тело не тронуто). `grazhdanstvo-portugalii-golden-visa-ari-…` оставлен: «в 2027» там может быть реальной датой для когорт.

**Не сделано / дальше**
- Пункты 9 и 10 P0 — по-прежнему без первоисточника (заметки и так в архиве).
- Календарь (§3 п. 10) — не трогали, это зона другой сессии.
- `estonia-russia-border-closure-impact-2026`, Termo-оговорка, «Беременность и роды», «Документы для РФ», Porta 65 Jovem — новые evergreen-страницы под заморозкой фич не делались.
- Январский проход 2027: RMMG, IAS, коэффициент аренды, «2027» обратно в title только вместе с цифрами.
