/** Exact-match SEO targets for high-intent queries (Google + Yandex). */
export type QueryLongTailTarget = {
  path?: string;
  guideSlug?: string;
  programSlug?: string;
  /** Optional on-page H1 override (program pages only). */
  pageH1?: string;
  primaryQuery: string;
  queries: string[];
  seoTitle: string;
  seoDescription: string;
};

export const QUERY_LONG_TAIL_TARGETS: QueryLongTailTarget[] = [
  // —— Portugal (flagship) ——
  {
    path: "/ru/portugal",
    primaryQuery: "внж португалия d8 d7 2026 для россиян",
    queries: [
      "внж португалия d8 d7 2026 для россиян",
      "переехать в португалию из россии легально 2026",
      "aima португалия запись биометрия после визы",
      "d8 digital nomad португалия 2026",
      "d7 пассивный доход португалия порог",
      "nif aima activobank португалия",
    ],
    seoTitle: "ВНЖ Португалия D8/D7 2026 — €3 680 / €920",
    seoDescription:
      "D8 и D7 Португалия 2026: €3 680 / €920, AIMA, NIF, практика сообщества. Коридор №1 Emigro для паспортов RU/BY/UA/KZ.",
  },
  {
    path: "/ru/guides/vnj-portugaliya-d8-d7-grazhdanstvo-2026",
    guideSlug: "vnj-portugaliya-d8-d7-grazhdanstvo-2026",
    primaryQuery: "d8 португалия минимальный доход 2026",
    queries: [
      "d8 португалия минимальный доход 2026",
      "d7 португалия пассивный доход сбережения 2026",
      "внж португалия d8 d7 2026 для россиян",
      "закон о гражданстве португалия 10 лет d8",
      "aima португалия запись 2026",
    ],
    seoTitle: "ВНЖ Португалии 2026: визы D7 и D8, доход, гражданство",
    seoDescription:
      "ВНЖ Португалии в 2026 году: D8 от €3 680 и D7 от €920 в месяц, подача через BLS в Москве, сроки AIMA, продление от €185,60, ПМЖ через 5 лет, паспорт через 10.",
  },
  {
    path: "/ru/portugal/programs/portugal-d8-digital-nomad",
    programSlug: "portugal-d8-digital-nomad",
    primaryQuery: "d8 digital nomad португалия 2026",
    queries: [
      "d8 digital nomad португалия 2026",
      "d8 португалия минимальный доход 2026",
      "внж португалия удалённая работа",
    ],
    seoTitle: "Виза D8 Португалия 2026: доход от €3 680/мес",
    seoDescription:
      "€3 680 = 4× МРОТ €920: средний доход за 3 мес.; подача в консульстве → виза D → AIMA. Семья: Portaria 1563/2007.",
  },
  {
    path: "/ru/portugal/programs/portugal-d7-passive-income",
    programSlug: "portugal-d7-passive-income",
    primaryQuery: "d7 португалия пассивный доход 2026",
    queries: [
      "d7 португалия пассивный доход 2026",
      "d7 португалия сбережения 2026",
      "внж португалия пенсия россиян",
    ],
    seoTitle: "D7 Португалия 2026: от €920/мес + сбережения",
    seoDescription:
      "€920 (1× МРОТ 2026), +€460 второй взрослый, +€276 ребёнок; средства минимум на 12 мес. (€11 040 для одного). Консульство → AIMA.",
  },
  {
    path: "/ru/guides/pervye-30-dnej-v-portugalii-2026",
    guideSlug: "pervye-30-dnej-v-portugalii-2026",
    primaryQuery: "nif португалия гражданин россии как получить",
    queries: [
      "nif португалия гражданин россии как получить",
      "первые 30 дней в португалии после переезда чеклист",
      "activobank португалия счёт для иностранца",
      "aima биометрия после прилёта",
    ],
    seoTitle: "Первые 30 дней в Португалии 2026: NIF, AIMA, банк",
    seoDescription:
      "Что сделать в первый месяц в Португалии по визе D7, D8 или D2: NIF, договор аренды, банк, запись в AIMA, номер SNS, школа и бюджет Лиссабона, Порту и Браги.",
  },
  // —— Spain ——
  {
    path: "/ru/spain",
    primaryQuery: "digital nomad испания 2026",
    queries: [
      "digital nomad испания 2026",
      "внж испания digital nomad 2026",
      "teletrabajo испания внж",
    ],
    seoTitle: "Digital nomad ES 2026: 200% SMI — RU/BY",
    seoDescription:
      "Digital nomad visa Испания 2026: порог ≈ €2.442/мес (200% SMI mensual), teletrabajo, Beckham 24%, non-lucrative. Wizard, программы и новости для RU/BY/UA/KZ.",
  },
  {
    path: "/ru/guides/vnj-ispaniya-2026",
    guideSlug: "vnj-ispaniya-2026",
    primaryQuery: "digital nomad испания 2026",
    queries: [
      "digital nomad испания 2026",
      "digital nomad visa испания для россиян 2026",
      "внж испания teletrabajo порог дохода",
      "digital nomad испания 2027 доход",
    ],
    seoTitle: "ВНЖ в Испании 2026: digital nomad, no lucrativa",
    seoDescription:
      "ВНЖ в Испании: digital nomad от €2 442 в месяц в 2026 и €2 572 с 1 января 2027, no lucrativa от €2 400, семья, налоги по режиму Бекхэма и подача в Москве.",
  },
  {
    path: "/ru/spain/programs/spain-digital-nomad",
    programSlug: "spain-digital-nomad",
    primaryQuery: "digital nomad visa испания 2026",
    queries: [
      "digital nomad visa испания 2026",
      "виза цифрового кочевника испания 2026",
      "teletrabajo внж испания требования",
    ],
    seoTitle: "Digital nomad visa Испания 2026 — teletrabajo",
    seoDescription:
      "ВНЖ digital nomad (teletrabajo) в Испании 2026: доход от ≈ €2.442/мес (200% SMI mensual), до 20% из ES, медстраховка, сроки подачи. Для паспортов RU/BY/UA/KZ.",
  },
  {
    path: "/ru/guides/digital-nomad-vizy-evropy-sravnenie-2026",
    guideSlug: "digital-nomad-vizy-evropy-sravnenie-2026",
    primaryQuery: "digital nomad европа 2026 сравнение",
    queries: [
      "digital nomad визы европа сравнение 2026",
      "digital nomad португалия испания италия 2026",
      "digital nomad испания vs португалия 2026",
      "куда переехать digital nomad европа 2026",
      "сравнение дн виз ес пороги 2026",
      "лучшая digital nomad виза европа для россиян",
      "digital nomad виза европа 2026 доход налоги пмж",
      "какие digital nomad визы ведут к пмж",
    ],
    seoTitle: "Виза цифрового кочевника в Европе 2026: сравнение 11 стран",
    seoDescription:
      "Сравниваем визы цифрового кочевника в 11 странах Европы: доход от €2 442 в месяц в Испании, налоги, семья, ПМЖ и доступ для граждан России, Беларуси и Казахстана.",
  },
  // —— Germany ——
  {
    path: "/ru/germany",
    primaryQuery: "blue card германия 2026",
    queries: ["blue card германия 2026", "eu blue card germany 2026", "миграция через blue card eu"],
    seoTitle: "EU Blue Card Германия 2026 — коридор релокации",
    seoDescription:
      "Blue Card и Chancenkarte Германия: пороги €50 700 / €45 934, с 2027 года около €53 100 / €48 109. Документы, ПМЖ за 21–27 мес., паспорта RU/BY/UA/KZ.",
  },
  {
    path: "/ru/guides/vnj-germaniya-2026",
    guideSlug: "vnj-germaniya-2026",
    primaryQuery: "внж германия 2026",
    queries: [
      "внж германия 2026",
      "blue card германия 2026 для россиян",
      "chancenkarte германия 2026",
      "миграция через blue card eu",
    ],
    seoTitle: "ВНЖ Германии 2026 для россиян: пути и пороги",
    seoDescription:
      "ВНЖ в Германии: Blue Card от €50 700 в 2026 и €53 100 в 2027 году, Chancenkarte без оффера, фриланс, семья без A1, ПМЖ за 21 месяц и подача из Москвы.",
  },
  {
    path: "/ru/germany/programs/germany-eu-blue-card",
    programSlug: "germany-eu-blue-card",
    primaryQuery: "eu blue card германия 2026",
    queries: ["eu blue card германия 2026", "blue card germany salary threshold 2026"],
    seoTitle: "EU Blue Card Германия 2026 — пороги и документы",
    seoDescription:
      "EU Blue Card Германия: от €50 700 или €45 934 (дефицит, IT) в 2026, с 2027 года около €53 100 и €48 109. Оффер, диплом, паспорта RU/BY/UA/KZ.",
  },
  // —— Belarus ——
  {
    path: "/ru/guides/belorusy-v-evropu-vnj-2026",
    guideSlug: "belorusy-v-evropu-vnj-2026",
    primaryQuery: "белорусы внж европа 2026",
    queries: [
      "белорусы внж европа 2026",
      "внж в европе для белорусов без temporary protection",
      "беларусь work permit польша 2026",
      "oswiadczenie польша белорусы",
      "type a польша vs oświadczenie",
      "mazowieckie очередь внж 2026",
      "edoręczenia польша иностранец",
      "банк после 19 пакета белорусы ес",
    ],
    seoTitle: "ВНЖ в Европе для белорусов 2026: Польша, Литва, Германия",
    seoDescription:
      "Где белорусам получить ВНЖ в Европе в 2026 году: виза D в Польшу из Минска, Бреста и Гродно, Литва через Ереван и Тбилиси, запрет Чехии, паспорт и карты.",
  },
  {
    path: "/ru/guides/podtverdit-dohod-dengi-dlya-vnj-esli-dohod-iz-rossii-2026",
    guideSlug: "podtverdit-dohod-dengi-dlya-vnj-esli-dohod-iz-rossii-2026",
    primaryQuery: "подтвердить доход из россии для внж 2026",
    queries: [
      "подтвердить доход из россии для внж 2026",
      "доход из россии d8 d7 португалия",
      "выписки банка для внж европа",
      "санкции доход россия внж",
    ],
    seoTitle: "Доход из РФ для D8/D7 2026 — документы",
    seoDescription:
      "Как подтвердить доход и сбережения из РФ для D8/D7 Португалия: выписки, договоры, санкции, типовые ошибки консульства. Для граждан РФ и СНГ.",
  },
  {
    path: "/ru/guides/d7-vs-digital-nomad-visa-sravnenie",
    guideSlug: "d7-vs-digital-nomad-visa-sravnenie",
    primaryQuery: "d7 vs d8 португалия 2026",
    queries: [
      "d7 vs d8 португалия 2026",
      "d7 или digital nomad португалия",
      "d7 vs digital nomad visa сравнение",
    ],
    seoTitle: "D7 или D8 Португалия 2026: чем отличаются и что выбрать",
    seoDescription:
      "D7 от €920 в месяц для пассивного дохода, D8 от €3 680 для удалённой работы: отличия, пороги 2027 года, налоги, семья и очередь в AIMA.",
  },
  {
    path: "/ru/guides/portugaliya-vs-ispaniya-vnj-2026",
    guideSlug: "portugaliya-vs-ispaniya-vnj-2026",
    primaryQuery: "португалия vs испания внж 2026",
    queries: [
      "португалия vs испания внж 2026",
      "куда переехать португалия или испания 2026",
      "d8 vs digital nomad испания",
    ],
    seoTitle: "Португалия или Испания: где получить ВНЖ в 2026 году",
    seoDescription:
      "Португалия или Испания для ВНЖ в 2026 году: D8 от €3 680 против испанской визы от €2 442 в месяц, пенсия и рента, налоги, очереди AIMA и TIE, гражданство.",
  },
  {
    path: "/ru/guides/konsulskaya-podacha-rf-by-kz-2026-yurisdiktsiya",
    guideSlug: "konsulskaya-podacha-rf-by-kz-2026-yurisdiktsiya",
    primaryQuery: "консульская подача d виза рф 2026",
    queries: [
      "консульская подача d виза рф 2026",
      "где подавать d8 португалия гражданин россии",
      "консульская юрисдикция беларусь внж",
    ],
    seoTitle: "Где подавать на визу D гражданам РФ, РБ и РК 2026",
    seoDescription:
      "Свободный слот в консульстве ещё не значит, что вас примут. Где подавать на визу D россиянам, белорусам и казахстанцам: правила Португалии, Испании, Германии.",
  },
  {
    path: "/ru/guides/dokumenty-dlya-pereezda-iz-rossii-2026-apostil-nesudimost",
    guideSlug: "dokumenty-dlya-pereezda-iz-rossii-2026-apostil-nesudimost",
    primaryQuery: "документы для переезда из россии 2026 апостиль",
    queries: [
      "документы для переезда из россии 2026 апостиль",
      "справка о несудимости для внж европа",
      "апостиль свидетельство о рождении внж",
    ],
    seoTitle: "Документы переезд РФ 2026 — апостиль, ВНЖ",
    seoDescription:
      "Какие документы подготовить для переезда из России в Европу: апостиль, справка о несудимости, доверенности, переводы, дети, дипломы, сроки.",
  },
  {
    path: "/ru/guides/pervye-30-dnej-v-ispanii-2026",
    guideSlug: "pervye-30-dnej-v-ispanii-2026",
    primaryQuery: "первые 30 дней в испании после прилёта чеклист",
    queries: [
      "первые 30 дней в испании после прилёта чеклист",
      "nie испания гражданин россии как получить",
      "empadronamiento tie extranjería 2026",
    ],
    seoTitle: "Первые 30 дней в Испании 2026: TIE, падрон, NIE",
    seoDescription:
      "Первый месяц в Испании после визы D: TIE нужно подать за месяц, сбор €16,08, NIE уже в визе. Рассказываем про падрон, банк, соцстрах и бюджет Мадрида и Валенсии.",
  },
  // —— Transit hubs (Google long-tail) ——
  {
    path: "/ru/guides/bali-indoneziya-dlya-rossiyan-2026",
    guideSlug: "bali-indoneziya-dlya-rossiyan-2026",
    primaryQuery: "бали для россиян 2026",
    queries: [
      "бали для россиян 2026",
      "бали digital nomad 2026",
      "e33g remote worker indonesia 2026",
      "виза бали россияне 2026",
      "second home индонезия vs e33g",
    ],
    seoTitle: "Бали для россиян 2026 — E33G Remote Worker, B211A",
    seoDescription:
      "Бали для россиян 2026: E33G Remote Worker ($60k/год), B211A, Second Home отдельно. Стоимость жизни, налоги и подготовка EU-маршрута.",
  },
  {
    path: "/ru/guides/chernogoriya-vnj-dlya-rossiyan-2026",
    guideSlug: "chernogoriya-vnj-dlya-rossiyan-2026",
    primaryQuery: "черногория внж для россиян 2026",
    queries: [
      "черногория внж для россиян 2026",
      "черногория digital nomad 2026",
      "внж черногория 1800 евро",
      "черногория безвиз россияне 2026",
      "doo черногория после января 2026",
      "черногория хаб перед шенгеном",
    ],
    seoTitle: "ВНЖ в Черногории 2026: виза, кочевники, жильё",
    seoDescription:
      "Черногория с 1 ноября 2026 пускает россиян и белорусов только по визе. Как получить ВНЖ: карта цифрового кочевника, компания от €5 000 налогов, жильё от €150 000.",
  },
  {
    path: "/ru/guides/gruziya-dlya-rossiyan-2026",
    guideSlug: "gruziya-dlya-rossiyan-2026",
    primaryQuery: "соглашение об избежании двойного налогообложения россия грузия 2026",
    queries: [
      "соглашение об избежании двойного налогообложения россия грузия 2026",
      "грузия для россиян 2026",
      "сидн россия грузия действует",
      "медстраховка грузия 2026",
      "work permit грузия 2026",
      "внж грузия недвижимость 150000",
      "it residence permit грузия",
    ],
    seoTitle: "Грузия для россиян 2026: ВНЖ и право на работу",
    seoDescription:
      "Грузия для россиян в 2026: год без визы, страховка от 30 000 лари, право на работу с 1 марта, ВНЖ для IT от $25 000 в год и за жильё дороже $150 000, налог ИП 1%.",
  },
  // —— Top discovery (search+LLM) ——
  {
    path: "/ru/guides/bank-i-iban-dlya-rossiyan-v-evrope-2026",
    guideSlug: "bank-i-iban-dlya-rossiyan-v-evrope-2026",
    primaryQuery: "банк iban для россиян в европе 2026",
    queries: [
      "банк iban для россиян в европе 2026",
      "wise для россиян 2026 внж",
      "открыть счёт в европе с паспортом рф",
      "revolut блокировка россиян 2026",
      "paysera россияне внж",
      "19 пакет санкций wise карта",
      "n26 для россиян с внж",
      "виза d wise revolut россиянам",
      "article 5b санкции платёжные услуги россияне",
    ],
    seoTitle: "Счёт в банке ЕС для россиян 2026: где открыть IBAN",
    seoDescription:
      "Как россиянину открыть счёт и IBAN в ЕС в 2026: что запрещает Article 5b, когда помогает ВНЖ или виза D, Wise, Revolut, Paysera и местные банки.",
  },
  {
    path: "/ru/guides/prodlenie-vnzh-portugaliya-aima-2026",
    guideSlug: "prodlenie-vnzh-portugaliya-aima-2026",
    primaryQuery: "продление внж португалия aima 2026",
    queries: [
      "продление внж португалия aima 2026",
      "portal renovacoes aima.gov.pt",
      "taxa renovação aima 2026",
      "aima продление d7 d8 сколько стоит",
      "просроченный título португалия летать",
      "agora imigrante renovação",
      "как проверить срок оплаты DUC AIMA",
    ],
    seoTitle: "Продление ВНЖ Португалии 2026: AIMA renovação",
    seoDescription:
      "Продление ВНЖ Португалии через Portal das Renovações AIMA: окно до 31.03.2027, подача за 30 дней, сборы €99,80 + €85,80, шесть месяцев после истечения карты.",
  },
  {
    path: "/ru/guides/kazahstantsy-v-evropu-vnj-2026",
    guideSlug: "kazahstantsy-v-evropu-vnj-2026",
    primaryQuery: "казахстанцы внж европа 2026",
    queries: [
      "казахстанцы внж европа 2026",
      "казахстан шенген виза 2026",
      "blue card германия из алматы",
      "d8 португалия казахстан москва",
      "внж польша гражданин казахстана",
      "facilitation казахстан ес 2026",
      "национальная виза pt из казахстана",
    ],
    seoTitle: "ВНЖ в Европе для казахстанцев 2026: страны и пороги",
    seoDescription:
      "ВНЖ в Европе для граждан Казахстана 2026: Германия, Польша, Испания, Португалия, пороги дохода, подача в Астане, Алматы и Москве, сроки гражданства.",
  },
  {
    path: "/ru/guides/vnj-serbiya-dlya-rossiyan-2026",
    guideSlug: "vnj-serbiya-dlya-rossiyan-2026",
    primaryQuery: "сербия внж для россиян 2026",
    queries: [
      "сербия внж для россиян 2026",
      "сербия безвиз 30 дней россияне",
      "ип паушал сербия 2026",
      "doo сербия внж",
      "estranci unified permit сербия",
      "пмж сербия 3 года",
      "white card сербия банк",
    ],
    seoTitle: "ВНЖ в Сербии для россиян 2026: ИП, DOO, ПМЖ",
    seoDescription:
      "ВНЖ в Сербии для россиян: без визы 30 дней, ИП на паушале за €200–250 в месяц, ПМЖ через три года. Что не так с гражданством и как подать на визу в ЕС.",
  },
  {
    path: "/ru/netherlands",
    primaryQuery: "highly skilled migrant нидерланды 2026",
    queries: [
      "highly skilled migrant нидерланды 2026",
      "hsm нидерланды порог зарплаты 2026",
      "kennismigrant ind 2 недели",
      "внж нидерланды через работу офер",
      "erkend referent нидерланды",
      "30% ruling нидерланды 2026",
    ],
    seoTitle: "Нидерланды HSM 2026 — коридор Emigro",
    seoDescription:
      "Highly Skilled Migrant NL: пороги IND 2026, erkend referent, офер обязателен. Wizard и программы для RU/BY/UA/KZ.",
  },
  {
    path: "/ru/emigro-score",
    primaryQuery: "emigro score рейтинг стран релокация",
    queries: [
      "emigro score рейтинг стран релокация",
      "рейтинг стран для релокантов с паспортом рф",
      "emigro score методология",
      "сравнение стран въезд статус банки налоги",
      "куда легче переехать россиянину 2026 score",
    ],
    seoTitle: "Emigro Score — методология /100",
    seoDescription:
      "Как Emigro считает Score /100: въезд, статус, банки, налоги, перспектива; база паспорт РФ; таблица стран 2026.",
  },
  {
    path: "/ru/guides/kuda-pereehat-iz-rossii-2026-evropa-vnj",
    guideSlug: "kuda-pereehat-iz-rossii-2026-evropa-vnj",
    primaryQuery: "куда переехать из россии в 2026",
    queries: [
      "куда переехать из россии в 2026",
      "куда можно переехать из россии в 2026",
      "куда переехать жить в 2026",
      "страны для жизни 2026",
      "куда переехать из россии в европу 2026",
    ],
    seoTitle: "Куда переехать из России в 2026: страны и ВНЖ",
    seoDescription:
      "Куда переехать из России в 2026 и 2027 году: Португалия от €920, Испания от €2 400, Германия, Франция, Нидерланды, Польша. Пороги дохода, сроки и гражданство.",
  },
  // —— Extra corridors & guides (AEO density parity) ——
  {
    path: "/ru/wizard",
    primaryQuery: "подбор внж европа wizard",
    queries: [
      "подбор внж европа wizard",
      "какой внж подходит россиянину 2026",
      "калькулятор внж европа",
      "emigro wizard маршрут",
      "подобрать страну для внж без выбора заранее",
    ],
    seoTitle: "Wizard Emigro — подбор ВНЖ",
    seoDescription:
      "Глобальный wizard Emigro: подбор маршрута ВНЖ по паспорту, доходу и цели без заранее выбранной страны.",
  },
  {
    path: "/ru/assist",
    primaryQuery: "emigro assist подбор специалиста внж",
    queries: [
      "emigro assist подбор специалиста внж",
      "проверка маршрута внж консультация",
      "emigro assist сколько стоит",
      "помощь с документами внж европа",
    ],
    seoTitle: "Помощь с ВНЖ 2026: подбор специалиста бесплатно",
    seoDescription:
      "Emigro Assist: бесплатно подберём юриста или агентство по ВНЖ под ваш случай. Комиссию Emigro платит специалист, цена для вас не меняется.",
  },
  {
    path: "/ru/nalogi",
    primaryQuery: "налоговый резидент по дням присутствия 2026",
    queries: [
      "налоговый резидент по дням присутствия 2026",
      "как посчитать дни налогового резидентства португалия оаэ",
      "tax year cockpit emigro",
      "светофор налогового резидентства релокант",
      "двойное налогообложение релокант tie-breaker",
    ],
    seoTitle: "Налоговый резидент 2026: дни, светофор, сценарии",
    seoDescription:
      "Налоговый резидент 2026: дни по билетам, светофор PT/AE/IT/UK/US, сценарии. Бесплатно в @emigro_chat_bot — не замена бухгалтеру.",
  },
  {
    path: "/ru/poland",
    primaryQuery: "внж польша для россиян 2026",
    queries: [
      "внж польша для россиян 2026",
      "work permit польша 2026",
      "blue card польша порог",
      "b2b it польша иностранец",
      "освядчение польша россияне",
    ],
    seoTitle: "Польша ВНЖ 2026 — work / Blue Card / B2B",
    seoDescription:
      "Коридор Польша: work permit, EU Blue Card, B2B IT, oświadczenie. Практика для RU/BY/UA/KZ 2026.",
  },
  {
    path: "/ru/guides/vnj-polsha-2026",
    guideSlug: "vnj-polsha-2026",
    primaryQuery: "внж польша 2026 россияне белорусы",
    queries: [
      "внж польша 2026 россияне белорусы",
      "карта побыту польша сроки",
      "тип а work permit польша",
      "польша it b2b внж",
      "очередь urzędu mazowieckie",
    ],
    seoTitle: "ВНЖ Польша 2026: пороги, сроки, виза D для россиян",
    seoDescription:
      "ВНЖ Польши 2026: разрешение на работу от PLN 4 806, Blue Card от PLN 13 355,34, B2B, учёба, виза D для россиян и белорусов, сроки в Варшаве и паспорт.",
  },
  {
    path: "/ru/italy",
    primaryQuery: "внж италия digital nomad 2026",
    queries: [
      "внж италия digital nomad 2026",
      "elective residency италия",
      "italy digital nomad visa порог",
      "lavoro subordinato италия россияне",
    ],
    seoTitle: "Италия ВНЖ 2026 — DN / elective",
    seoDescription:
      "Коридор Италия: digital nomad, elective residency, lavoro. Пороги и консульская практика 2026.",
  },
  {
    path: "/ru/guides/vnj-italiya-2026-digital-nomad",
    guideSlug: "vnj-italiya-2026-digital-nomad",
    primaryQuery: "италия digital nomad visa 2026",
    queries: [
      "италия digital nomad visa 2026",
      "digital nomad италия доход порог",
      "visto digitale nomade italia",
      "внж италия удалённая работа",
      "италия дн виза из россии",
    ],
    seoTitle: "Digital Nomad Италия 2026: доход €28 500, документы, налоги",
    seoDescription:
      "Виза Digital Nomad в Италию 2026: какой доход ждут консульства (€28 000–28 500), документы, permesso за 8 дней, IRPEF, льгота impatriati, семья.",
  },
  {
    path: "/ru/guides/vnj-italiya-2026-elective-residency",
    guideSlug: "vnj-italiya-2026-elective-residency",
    primaryQuery: "elective residency италия 2026",
    queries: [
      "elective residency италия 2026",
      "residenza elettiva италия доход",
      "италия внж без работы пассивный доход",
      "visto residenza elettiva россияне",
    ],
    seoTitle: "ВНЖ в Италии 2026: Elective Residence от €31 000",
    seoDescription:
      "ВНЖ в Италии: Elective Residence от €31 000 в год без права работать, рабочие квоты Decreto Flussi на 2027 год, налог IRPEF, ПМЖ через 5 лет, паспорт через 10.",
  },
  {
    path: "/ru/france",
    primaryQuery: "passeport talent франция 2026",
    queries: [
      "passeport talent франция 2026",
      "внж франция для россиян 2026",
      "vls-ts франция национальная виза",
      "talent passport salary threshold",
    ],
    seoTitle: "Франция ВНЖ 2026 — Passeport Talent",
    seoDescription:
      "Коридор Франция: Passeport Talent, VLS-TS, пороги 2026. Для RU/BY/UA/KZ — wizard и гайды.",
  },
  {
    path: "/ru/guides/vnj-frantsiya-2026-passeport-talent",
    guideSlug: "vnj-frantsiya-2026-passeport-talent",
    primaryQuery: "passeport talent франция порог зарплаты 2026",
    queries: [
      "passeport talent франция порог зарплаты 2026",
      "talent passport france россияне",
      "внж франция через работу",
      "carte de séjour talent salarié",
    ],
    seoTitle: "Passeport Talent Франция 2026: порог €39 582 или €59 373",
    seoDescription:
      "ВНЖ Франции по карте Talent в 2026: €39 582 с французским дипломом, €59 373 с российским, карта €350, где подать россиянам, язык и гражданство.",
  },
  {
    path: "/ru/guides/vnj-niderlandy-2026-highly-skilled",
    guideSlug: "vnj-niderlandy-2026-highly-skilled",
    primaryQuery: "внж нидерланды highly skilled migrant гайд",
    queries: [
      "внж нидерланды highly skilled migrant гайд",
      "hsm ind зарплата 2026 under 30",
      "kennismigrant через агентство",
      "нидерланды внж без офера невозможно",
    ],
    seoTitle: "ВНЖ в Нидерландах 2026: Highly Skilled Migrant",
    seoDescription:
      "ВНЖ в Нидерландах по работе: зарплата от €5 942, с января 2027 года €6 168 в месяц, льгота 27% вместо 30%, решение IND за 2 недели, ПМЖ через 5 лет.",
  },
  {
    path: "/ru/greece",
    primaryQuery: "digital nomad греция 2026",
    queries: [
      "digital nomad греция 2026",
      "fip греция financially independent",
      "golden visa греция 2026 порог",
      "внж греция для россиян",
    ],
    seoTitle: "Греция ВНЖ 2026 — DN / FIP / GV",
    seoDescription:
      "Коридор Греция: Digital Nomad, FIP, Golden Visa. Пороги и практика 2026 для RU/BY/UA/KZ.",
  },
  {
    path: "/ru/guides/vnj-gretsiya-2026-digital-nomad-fip-golden-visa",
    guideSlug: "vnj-gretsiya-2026-digital-nomad-fip-golden-visa",
    primaryQuery: "внж греция digital nomad fip 2026",
    queries: [
      "внж греция digital nomad fip 2026",
      "греция дн виза доход",
      "financially independent person греция",
      "golden visa афины порог недвижимости",
    ],
    seoTitle: "Греция DN / FIP / Golden Visa 2026",
    seoDescription:
      "Греция 2026: Digital Nomad, FIP, Golden Visa — пороги, документы, консульство для RU/BY.",
  },
  {
    path: "/ru/hungary",
    primaryQuery: "white card венгрия 2026",
    queries: [
      "white card венгрия 2026",
      "guest investor венгрия",
      "внж венгрия digital nomad",
      "венгрия white card порог",
    ],
    seoTitle: "Венгрия White Card 2026",
    seoDescription:
      "Коридор Венгрия: White Card от €3 000 в месяц; Guest Investor закрывается 01.01.2027 (2026. évi CXIV). Для паспортов RU/BY/UA/KZ.",
  },
  {
    path: "/ru/guides/vnj-vengriya-2026-white-card-guest-investor",
    guideSlug: "vnj-vengriya-2026-white-card-guest-investor",
    primaryQuery: "венгрия white card для россиян",
    queries: [
      "венгрия white card для россиян",
      "hungary white card income 2026",
      "guest investor program hungary",
      "внж венгрия удалёнка",
    ],
    seoTitle: "ВНЖ Венгрия 2026–2027: White Card и Guest Investor",
    seoDescription:
      "ВНЖ в Венгрии: White Card от €3 000 чистыми в месяц на срок до двух лет, без семьи и ПМЖ. Программу Guest Investor закрывают с 1 января 2027 года.",
  },
  {
    path: "/ru/cyprus",
    primaryQuery: "digital nomad кипр 2026",
    queries: [
      "digital nomad кипр 2026",
      "fip кипр category f",
      "non-dom кипр налоги",
      "внж кипр для россиян",
    ],
    seoTitle: "Кипр ВНЖ 2026 — DN / FIP / Non-Dom",
    seoDescription:
      "Коридор Кипр: Digital Nomad, Category F, Non-Dom. Практика 2026 для RU/BY/UA/KZ.",
  },
  {
    path: "/ru/cyprus/programs/cyprus-family-reunification",
    programSlug: "cyprus-family-reunification",
    primaryQuery: "воссоединение семьи кипр 2026",
    queries: [
      "воссоединение семьи кипр 2026",
      "family reunification cyprus migration department",
      "внж кипр для супруга спонсор 2 года",
      "кипр внж не шенген семья",
    ],
    seoTitle: "Воссоединение семьи Кипр 2026 — документы",
    seoDescription:
      "Воссоединение семьи на Кипре: спонсор с ВНЖ, документы CRMD, подача Migration Department. ВНЖ Кипра ≠ Шенген. Emigro + gov.cy.",
  },
  {
    path: "/ru/guides/vnj-kipr-2026-digital-nomad-fip-non-dom",
    guideSlug: "vnj-kipr-2026-digital-nomad-fip-non-dom",
    primaryQuery: "кипр digital nomad visa порог 2026",
    queries: [
      "кипр digital nomad visa порог 2026",
      "category f кипр financially independent",
      "non dom cyprus 17 years",
      "внж кипр удалённая работа",
    ],
    seoTitle: "ВНЖ на Кипре 2026: кочевник, Pink Slip, non-dom",
    seoDescription:
      "ВНЖ на Кипре: виза цифрового кочевника от €3 500, Pink Slip от €24 000 в год, ПМЖ от €300 000, налоговый статус non-dom, гражданство и вступление в Шенген.",
  },
  {
    path: "/ru/malta",
    primaryQuery: "nomad residence malta 2026",
    queries: [
      "nomad residence malta 2026",
      "mprp мальта",
      "non-dom мальта налоги",
      "внж мальта для россиян",
    ],
    seoTitle: "Мальта ВНЖ 2026 — Nomad / MPRP",
    seoDescription:
      "Коридор Мальта: Nomad Residence, MPRP, Non-Dom. Пороги 2026 для RU/BY/UA/KZ.",
  },
  {
    path: "/ru/guides/vnj-malta-2026-nomad-mprp-non-dom",
    guideSlug: "vnj-malta-2026-nomad-mprp-non-dom",
    primaryQuery: "мальта nomad residence permit 2026",
    queries: [
      "мальта nomad residence permit 2026",
      "malta nomad income requirement",
      "mprp malta investment",
      "внж мальта digital nomad",
    ],
    seoTitle: "ВНЖ на Мальте 2026: кочевник, MPRP и non-dom",
    seoDescription:
      "ВНЖ на Мальте: виза кочевника от €42 000 в год, постоянный ВНЖ MPRP от €99 000 сборов и жильё, налоги non-dom. Для граждан РФ и Беларуси программы закрыты.",
  },
  {
    path: "/ru/croatia",
    primaryQuery: "digital nomad хорватия 2026",
    queries: [
      "digital nomad хорватия 2026",
      "внж хорватия удалёнка",
      "croatia digital nomad visa порог",
    ],
    seoTitle: "Хорватия Digital Nomad 2026",
    seoDescription:
      "Коридор Хорватия: Digital Nomad (временный). Пороги и практика для RU/BY 2026.",
  },
  {
    path: "/ru/guides/vnj-horvatiya-2026-digital-nomad",
    guideSlug: "vnj-horvatiya-2026-digital-nomad",
    primaryQuery: "хорватия digital nomad visa 2026",
    queries: [
      "хорватия digital nomad visa 2026",
      "digital nomad croatia income",
      "внж хорватия 18 месяцев",
      "хорватия дн для россиян",
    ],
    seoTitle: "ВНЖ Хорватия 2026: виза цифрового кочевника",
    seoDescription:
      "Digital nomad в Хорватии: доход от €3 622,50 в месяц, срок до 18 месяцев, 0% налога с работы на иностранную компанию. Как подать с паспортом РФ и что почём.",
  },
  {
    path: "/ru/bulgaria",
    primaryQuery: "digital nomad болгария 2026",
    queries: [
      "digital nomad болгария 2026",
      "eood болгария внж",
      "type d болгария виза",
      "внж болгария для россиян",
    ],
    seoTitle: "Болгария ВНЖ 2026 — DN / EOOD",
    seoDescription:
      "Коридор Болгария: Type D, Digital Nomad, EOOD. Практика 2026 для RU/BY/UA/KZ.",
  },
  {
    path: "/ru/guides/vnj-bolgariya-2026-type-d-digital-nomad-eood",
    guideSlug: "vnj-bolgariya-2026-type-d-digital-nomad-eood",
    primaryQuery: "болгария digital nomad eood 2026",
    queries: [
      "болгария digital nomad eood 2026",
      "type d bulgaria residence",
      "открыть eood болгария россияне",
      "внж болгария удалённая работа",
    ],
    seoTitle: "Болгария Type D / DN / EOOD 2026",
    seoDescription:
      "Болгария 2026: Type D, Digital Nomad, EOOD — пороги, компания, документы.",
  },
  {
    path: "/ru/czechia",
    primaryQuery: "внж чехия 2026 россияне",
    queries: [
      "внж чехия 2026 россияне",
      "employee card чехия",
      "živnost чехия ит",
      "blue card чехия порог",
    ],
    seoTitle: "Чехия ВНЖ 2026 — Employee Card / živnost",
    seoDescription:
      "ВНЖ в Чехии в 2026 году: Employee Card, EU Blue Card, živnost для граждан Украины и Казахстана. Россиянам и белорусам открыт в основном семейный маршрут.",
  },
  {
    path: "/ru/guides/vnj-chehiya-2026",
    guideSlug: "vnj-chehiya-2026",
    primaryQuery: "чехия employee card 2026",
    queries: [
      "чехия employee card 2026",
      "внж чехия через работу",
      "živnostenský list иностранец",
      "чехия blue card зарплата",
    ],
    seoTitle: "ВНЖ в Чехии 2026: рабочая карта, живность, учёба",
    seoDescription:
      "ВНЖ в Чехии: рабочая карта от CZK 22 400, с января 24 900, Blue Card от CZK 73 823, живность, учёба и ПМЖ через 5 лет. Что доступно россиянам и белорусам.",
  },
  {
    path: "/ru/austria",
    primaryQuery: "rwr card австрия 2026",
    queries: [
      "rwr card австрия 2026",
      "внж австрия для россиян",
      "eu blue card австрия",
      "red white red card points",
    ],
    seoTitle: "Австрия RWR Card 2026",
    seoDescription:
      "Коридор Австрия: RWR Card, EU Blue Card, самозанятость. Пороги 2026.",
  },
  {
    path: "/ru/guides/vnj-austria-2026",
    guideSlug: "vnj-austria-2026",
    primaryQuery: "австрия внж red-white-red card",
    queries: [
      "австрия внж red-white-red card",
      "rwr card points calculator",
      "австрия blue card порог",
      "внж австрия без работы сложно",
    ],
    seoTitle: "ВНЖ в Австрии 2026: Red-White-Red Card, зарплаты",
    seoDescription:
      "ВНЖ в Австрии: Red-White-Red Card от €3 465 в месяц и 55 баллов, Blue Card от €55 678 в год, стартап от €30 000, жизнь без работы по квоте. Визы кочевника нет.",
  },
  {
    path: "/ru/invest/compare",
    primaryQuery: "сравнение golden visa 2026",
    queries: [
      "сравнение golden visa 2026",
      "golden visa европа 2026 сравнение",
      "golden visa пороги 2026",
      "где купить внж за инвестиции ес",
    ],
    seoTitle: "Сравнение Golden Visa 2026 — 8 программ, РФ и РБ",
    seoDescription:
      "Таблица 8 программ: порог, гражданство и паспорта РФ/РБ. Венгрия закрывает Guest Investor 01.01.2027; ОАЭ открыты по ICP и DLD. Сверка 03.11.2026.",
  },
  {
    path: "/ru/guides/investitsionnyy-vnj-evropa-golden-visa-2026",
    guideSlug: "investitsionnyy-vnj-evropa-golden-visa-2026",
    primaryQuery: "инвестиционный внж европа 2026",
    queries: [
      "инвестиционный внж европа 2026",
      "инвестиционный внж португалия греция",
      "golden visa португалия италия испания 2026",
      "что осталось от golden visa в европе",
    ],
    seoTitle: "ВНЖ за инвестиции в Европе 2026–2027",
    seoDescription:
      "ВНЖ за инвестиции в Европе: Португалия от €500 000 и новые правила с мая 2027 года, Греция, Италия, Мальта, Кипр. Какие Golden Visa доступны россиянам.",
  },
  {
    path: "/ru/guides/grazhdanstvo-portugaliya-ispaniya-2026",
    guideSlug: "grazhdanstvo-portugaliya-ispaniya-2026",
    primaryQuery: "гражданство португалия сроки 2026",
    queries: [
      "гражданство португалия сроки 2026",
      "гражданство испания 10 лет",
      "натурализация после внж pt es",
      "язык a2 ciple португалия",
    ],
    seoTitle: "Гражданство Португалии и Испании 2026: сроки, язык",
    seoDescription:
      "Гражданство Португалии и Испании: 10 лет проживания, экзамены CIPLE, DELE и CCSE, новые правила с 1 января 2027 года и судьба российского паспорта.",
  },
  {
    path: "/ru/guides/shengen-turist-vs-vnzh-2026",
    guideSlug: "shengen-turist-vs-vnzh-2026",
    primaryQuery: "шенген турист vs внж 2026",
    queries: [
      "шенген турист vs внж 2026",
      "можно ли жить в европе по шенгену",
      "90/180 правило шенген",
      "туристическая виза не даёт работу ес",
    ],
    seoTitle: "Шенген vs ВНЖ 2026",
    seoDescription:
      "Почему шенген-турист ≠ ВНЖ: 90/180, работа, банки, консульский риск. Emigro 2026.",
  },
  {
    path: "/ru/guides/kuda-uehat-iz-rossii-srochno-2026-evropa-bezviz-haby",
    guideSlug: "kuda-uehat-iz-rossii-srochno-2026-evropa-bezviz-haby",
    primaryQuery: "куда уехать из россии срочно 2026",
    queries: [
      "куда уехать из россии срочно 2026",
      "безвиз для россиян хабы 2026",
      "срочный выезд сербия грузия армения",
      "легализация после выезда из рф",
    ],
    seoTitle: "Куда срочно уехать из России в 2026 году: без визы",
    seoDescription:
      "Куда уехать из России без визы: Грузия на год, Армения на 180 дней, Сербия на 30, Турция на 60. Черногория закрылась с 1 ноября. Как перейти к визе D и ВНЖ.",
  },
  {
    path: "/ru/guides/vnj-bez-raboty-passivnyy-dohod-sberezheniya-2026",
    guideSlug: "vnj-bez-raboty-passivnyy-dohod-sberezheniya-2026",
    primaryQuery: "внж европа без работы пассивный доход",
    queries: [
      "внж европа без работы пассивный доход",
      "d7 non-lucrative fip сравнение",
      "внж на сбережениях европа 2026",
      "пассивный доход для внж пороги",
    ],
    seoTitle: "ВНЖ без работы в Европе 2026: пассивный доход",
    seoDescription:
      "ВНЖ без работы в Европе: Португалия D7 от €920 в месяц, Испания от €2 400, Австрия от €2 617, Италия от €31 000 в год, Греция от €3 500. Доход и налоги.",
  },
  {
    path: "/ru/serbia",
    primaryQuery: "сербия хаб релокация 2026",
    queries: [
      "сербия хаб релокация 2026",
      "переехать в сербию из россии",
      "сербия консульства ес белград",
      "транзитный хаб сербия перед внж",
    ],
    seoTitle: "Сербия — транзитный хаб Emigro",
    seoDescription:
      "Сербия как хаб: безвиз, DOO, консульства EU. Не Шенген — мост к ВНЖ.",
  },

  // —— Spanish LATAM corridor (/es) ——
  {
    path: "/es",
    primaryQuery: "residencia España latinoamericanos 2026",
    queries: [
      "residencia España latinoamericanos 2026",
      "emigrar a España desde Latinoamérica 2026",
      "nacionalidad española 2 años iberoamericanos",
      "nómada digital España LATAM 2026",
      "visado no lucrativa España latinoamericanos",
      "residencia España vs Portugal LATAM",
      "art 22 codigo civil nacionalidad española",
    ],
    seoTitle: "LATAM → España y Portugal 2026 — Emigro",
    seoDescription:
      "Residencia para hispanohablantes LATAM: UY/EC/PE/PY/CO/CL → España y Portugal. Evaluador, pilares y nacionalidad española ~2 años (art. 22).",
  },
  {
    path: "/es/wizard",
    primaryQuery: "evaluador residencia España Portugal LATAM",
    queries: [
      "evaluador residencia España Portugal LATAM",
      "comparar nómada digital España Portugal",
      "ruta residencia España desde Colombia Uruguay Chile",
      "qué visa me conviene España LATAM",
      "wizard emigro residencia española",
      "comparar no lucrativa vs nómada digital",
    ],
    seoTitle: "Evaluador LATAM → España y Portugal",
    seoDescription:
      "Compare rutas de residencia ES/PT con pasaporte UY/EC/PE/PY/CO/CL: ingresos, familia y horizonte de nacionalidad.",
  },
  {
    path: "/es/assist",
    primaryQuery: "consulta residencia España Emigro assist",
    queries: [
      "consulta residencia España Emigro assist",
      "ayuda documentos visa España latinoamericanos",
      "revisión ruta nómada digital España",
    ],
    seoTitle: "Ayuda con residencia 2026: especialista gratis",
    seoDescription:
      "Emigro Assist LATAM: le presentamos gratis un abogado o agencia para España o Portugal. La comisión la paga el especialista, no usted.",
  },
  {
    path: "/es/spain",
    primaryQuery: "hub España residencia LATAM 2026",
    queries: [
      "hub España residencia LATAM 2026",
      "España destino residencia latinoamericanos",
      "programas residencia España Emigro",
      "nómada digital y no lucrativa España hub",
    ],
    seoTitle: "España — hub destino LATAM",
    seoDescription:
      "Hub España para LATAM: nómada digital, no lucrativa, nacionalidad art. 22. Enlace a guías y wizard.",
  },
  {
    path: "/es/portugal",
    primaryQuery: "Portugal D8 D7 latinoamericanos 2026",
    queries: [
      "Portugal D8 D7 latinoamericanos 2026",
      "alternativa Portugal vs España residencia",
      "digital nomad Portugal LATAM umbral",
      "D7 Portugal pasaporte colombiano chileno",
    ],
    seoTitle: "Portugal — hub destino LATAM",
    seoDescription:
      "Hub Portugal LATAM: D8 ~€3.680 / D7 ~€920 vs horizonte nacionalidad España art. 22.",
  },
  {
    path: "/es/uruguay",
    primaryQuery: "Uruguay a España residencia 2026",
    queries: [
      "Uruguay a España residencia 2026",
      "emigrar a España desde Uruguay requisitos",
      "visa nómada digital España uruguayos",
      "nacionalidad española uruguayos 2 años",
      "hub Uruguay Emigro España",
    ],
    seoTitle: "Uruguay → España 2026",
    seoDescription:
      "Hub Uruguay→España: Schengen corto ≠ residencia, nómada, no lucrativa, nacionalidad ~2 años.",
  },
  {
    path: "/es/ecuador",
    primaryQuery: "Ecuador a España residencia 2026",
    queries: [
      "Ecuador a España residencia 2026",
      "visado Schengen Ecuador España residencia",
      "nómada digital España ecuatorianos",
      "nacionalidad española ecuatorianos 2 años",
      "emigrar a España desde Ecuador visa",
    ],
    seoTitle: "Ecuador → España 2026",
    seoDescription:
      "Hub Ecuador→España: Schengen a menudo obligatorio; nómada/no lucrativa; nacionalidad ~2 años.",
  },
  {
    path: "/es/peru",
    primaryQuery: "Perú a España residencia 2026",
    queries: [
      "Perú a España residencia 2026",
      "emigrar a España desde Perú requisitos",
      "visa nómada digital España peruanos",
      "nacionalidad española peruanos 2 años",
      "hub Perú Emigro España",
    ],
    seoTitle: "Perú → España 2026",
    seoDescription:
      "Hub Perú→España: Schengen ≠ residencia, nómada 200% SMI, no lucrativa, nacionalidad ~2 años.",
  },
  {
    path: "/es/paraguay",
    primaryQuery: "Paraguay a España residencia 2026",
    queries: [
      "Paraguay a España residencia 2026",
      "emigrar a España desde Paraguay",
      "visa nómada digital España paraguayos",
      "nacionalidad española paraguayos 2 años",
      "hub Paraguay Emigro España",
    ],
    seoTitle: "Paraguay → España 2026",
    seoDescription:
      "Hub Paraguay→España: rutas de residencia y nacionalidad ~2 años (art. 22).",
  },
  {
    path: "/es/colombia",
    primaryQuery: "Colombia a España residencia 2026",
    queries: [
      "Colombia a España residencia 2026",
      "emigrar a España desde Colombia requisitos",
      "visa nómada digital España colombianos",
      "nacionalidad española colombianos 2 años",
      "BLS Bogotá visa nacional España",
      "hub Colombia Emigro España",
    ],
    seoTitle: "Visado España para colombianos 2026",
    seoDescription:
      "¿Colombianos necesitan visado Schengen? Turismo 90/180 vs visado nacional: nómada, NL y BLS Bogotá. Fuentes oficiales UE y consulado.",
  },
  {
    path: "/es/chile",
    primaryQuery: "Chile a España residencia 2026",
    queries: [
      "Chile a España residencia 2026",
      "emigrar a España desde Chile requisitos",
      "visa nómada digital España chilenos",
      "nacionalidad española chilenos 2 años",
      "hub Chile Emigro España",
    ],
    seoTitle: "Chile → España residencia 2026",
    seoDescription:
      "Hub Chile→España: Schengen 90 días ≠ residencia, nómada digital, no lucrativa y nacionalidad en 2 años (art. 22).",
  },
  {
    path: "/es/guides/residencia-espana-desde-colombia-2026",
    guideSlug: "residencia-espana-desde-colombia-2026",
    primaryQuery: "residencia en España para colombianos 2026",
    queries: [
      "residencia en España para colombianos 2026",
      "visa nómada digital España colombianos",
      "nacionalidad española colombianos 2 años",
      "emigrar a España desde Colombia requisitos",
      "no lucrativa España colombianos umbral",
      "Schengen vs residencia Colombia España",
      "cuánto se gana para nómada digital España Colombia",
    ],
    seoTitle: "Residencia España colombianos 2026 — 2 años",
    seoDescription:
      "Colombianos en España 2026: Schengen ≠ residencia. Nómada digital (200% SMI), no lucrativa, Bogotá/BLS y nacionalidad en 2 años (art. 22).",
  },
  {
    path: "/es/guides/residencia-espana-desde-uruguay-2026",
    guideSlug: "residencia-espana-desde-uruguay-2026",
    primaryQuery: "residencia en España para uruguayos 2026",
    queries: [
      "residencia en España para uruguayos 2026",
      "emigrar a España desde Uruguay",
      "visa nómada digital España uruguayos",
      "nacionalidad española uruguayos 2 años",
      "no lucrativa España uruguayos",
      "Montevideo consulado visa España",
    ],
    seoTitle: "Residencia en España para uruguayos 2026: visas",
    seoDescription:
      "Residencia en España para uruguayos en 2026: trabajo, nómada digital y no lucrativa, trámite en Montevideo, apostilla de 777 pesos y nacionalidad en 2 años.",
  },
  {
    path: "/es/guides/residencia-espana-desde-ecuador-2026",
    guideSlug: "residencia-espana-desde-ecuador-2026",
    primaryQuery: "residencia en España para ecuatorianos 2026",
    queries: [
      "residencia en España para ecuatorianos 2026",
      "visado Schengen Ecuador España residencia",
      "nómada digital España ecuatorianos",
      "nacionalidad española ecuatorianos 2 años",
      "no lucrativa España Ecuador",
      "visa corta Ecuador vs residencia España",
    ],
    seoTitle: "Residencia en España para ecuatorianos 2026",
    seoDescription:
      "Residencia en España para ecuatorianos en 2026: por qué hace falta visado incluso para viajar, cita en BLS de Quito o Guayaquil, familia, trabajo y nacionalidad.",
  },
  {
    path: "/es/guides/residencia-espana-desde-peru-2026",
    guideSlug: "residencia-espana-desde-peru-2026",
    primaryQuery: "residencia en España para peruanos 2026",
    queries: [
      "residencia en España para peruanos 2026",
      "emigrar a España desde Perú requisitos",
      "nacionalidad española peruanos 2 años",
      "visa nómada digital España peruanos",
      "no lucrativa España Perú umbral",
      "Lima consulado residencia España",
    ],
    seoTitle: "Residencia en España para peruanos 2026: visas",
    seoDescription:
      "Residencia en España para peruanos en 2026: qué visas van a BLS y cuál al consulado de Lima, nómada digital, no lucrativa, apostilla y nacionalidad en 2 años.",
  },
  {
    path: "/es/guides/residencia-espana-desde-paraguay-2026",
    guideSlug: "residencia-espana-desde-paraguay-2026",
    primaryQuery: "residencia en España para paraguayos 2026",
    queries: [
      "residencia en España para paraguayos 2026",
      "emigrar a España desde Paraguay",
      "visa nómada digital España paraguayos",
      "nacionalidad española paraguayos 2 años",
      "no lucrativa España Paraguay",
      "Asunción visa nacional España",
    ],
    seoTitle: "Residencia en España para paraguayos 2026: visas",
    seoDescription:
      "Residencia en España para paraguayos en 2026: cómo se pide la cita en Asunción por correo, trabajo, nómada digital, no lucrativa, apostilla y nacionalidad.",
  },
  {
    path: "/es/guides/residencia-espana-desde-chile-2026",
    guideSlug: "residencia-espana-desde-chile-2026",
    primaryQuery: "residencia en España para chilenos 2026",
    queries: [
      "residencia en España para chilenos 2026",
      "emigrar a España desde Chile requisitos",
      "visa nómada digital España chilenos",
      "nacionalidad española chilenos 2 años",
      "no lucrativa España Chile",
      "Santiago BLS visa España",
    ],
    seoTitle: "Vivir en España siendo chileno 2026: visas y NIE",
    seoDescription:
      "Cómo vivir en España siendo chileno en 2026: visa de nómada digital, trabajo, no lucrativa y familia, cita en Santiago, apostilla gratis, NIE y nacionalidad.",
  },
  {
    path: "/es/guides/visa-nomada-digital-espana-latam-2026",
    guideSlug: "visa-nomada-digital-espana-latam-2026",
    primaryQuery: "visa nómada digital España 2026 umbral",
    queries: [
      "visa nómada digital España 2026 umbral",
      "teletrabajo internacional España requisitos",
      "nómada digital España 200% SMI 2442",
      "UGE vs consulado nómada digital",
      "20% clientes españoles nómada digital",
      "visa digital nomad España LATAM 2026",
      "cuánto hay que ganar nómada digital España",
    ],
    seoTitle: "Teletrabajo España 2026: 200% SMI = €2.442",
    seoDescription:
      "Ingreso mínimo teletrabajo: 200% SMI = €2.442/mes en 2026 y €2.572 desde el 1.1.2027. Por qué también circulan €2.849 y €3.001. UGE o consulado.",
  },
  {
    path: "/es/guides/visado-no-lucrativa-espana-latam-2026",
    guideSlug: "visado-no-lucrativa-espana-latam-2026",
    primaryQuery: "visado no lucrativa España 2026",
    queries: [
      "visado no lucrativa España 2026",
      "residencia no lucrativa umbral IPREM",
      "no lucrativa España 2400 euros",
      "turista a no lucrativa España error",
      "medios económicos no lucrativa LATAM",
      "visa no lucrativa consulado primero",
    ],
    seoTitle: "Visa no lucrativa España 2026: requisitos y dinero",
    seoDescription:
      "Visa no lucrativa de España en 2026: 2.400 euros al mes o 28.800 en ahorros, familia, seguro, consulado, renovación con más de 183 días y nacionalidad.",
  },
  {
    path: "/es/guides/nacionalidad-espanola-latam-2026",
    guideSlug: "nacionalidad-espanola-latam-2026",
    primaryQuery: "nacionalidad española 2 años latinoamericanos",
    queries: [
      "nacionalidad española 2 años latinoamericanos",
      "artículo 22 codigo civil nacionalidad",
      "CCSE DELE nacionalidad española LATAM",
      "nacionalidad española iberoamericanos requisitos",
      "estudios cuentan para nacionalidad española",
      "cuántos años para nacionalidad española colombianos",
    ],
    seoTitle: "Nacionalidad española latinos 2026: 2 años y CCSE",
    seoDescription:
      "Nacionalidad española para latinoamericanos en 2026: dos años de residencia legal, uno si tu abuelo era español, fechas del CCSE 2027, tasa de 104,05 euros.",
  },
  {
    path: "/es/guides/ley-memoria-democratica-latam-2026",
    guideSlug: "ley-memoria-democratica-latam-2026",
    primaryQuery: "ley de memoria democrática nacionalidad 2026",
    queries: [
      "ley de memoria democrática nacionalidad 2026",
      "nacionalidad española por abuelos España",
      "LMD plazos y requisitos LATAM",
      "memoria democrática vs art 22 residencia",
      "quién puede pedir nacionalidad LMD 2026",
    ],
    seoTitle: "Ley Memoria Democrática 2026 — LATAM",
    seoDescription:
      "LMD 2026: nacionalidad por ascendencia española para LATAM — plazos, quién califica y en qué se diferencia de la residencia (art. 22).",
  },
  {
    path: "/es/guides/impuestos-beckham-espana-latam-2026",
    guideSlug: "impuestos-beckham-espana-latam-2026",
    primaryQuery: "régimen Beckham España 2026",
    queries: [
      "régimen Beckham España 2026",
      "impatriados España impuestos LATAM",
      "Beckham law España requisitos 2026",
      "impuestos nómada digital España",
      "IRNR vs residente fiscal España",
    ],
    seoTitle: "Ley Beckham España 2026: 24%, plazos y requisitos",
    seoDescription:
      "Ley Beckham en España 2026: 24% sobre el sueldo hasta 600.000 euros, seis años, Modelo 149 en seis meses, nómadas digitales, familia y desde qué sueldo ayuda.",
  },
  {
    path: "/es/guides/portugal-d8-d7-latam-2026",
    guideSlug: "portugal-d8-d7-latam-2026",
    primaryQuery: "Portugal D8 D7 para latinoamericanos 2026",
    queries: [
      "Portugal D8 D7 para latinoamericanos 2026",
      "D8 Portugal umbral 3680 LATAM",
      "D7 Portugal vs no lucrativa España",
      "nacionalidad Portugal vs España 2 años",
      "digital nomad Portugal colombianos chilenos",
      "cuándo elegir Portugal en vez de España",
    ],
    seoTitle: "Portugal D8/D7 LATAM 2026",
    seoDescription:
      "D8/D7 Portugal para LATAM vs España: umbrales, nacionalidad 7–10 años PT vs ~2 años ES art. 22.",
  },
  {
    path: "/es/guides/primeros-30-dias-en-espana-2026",
    guideSlug: "primeros-30-dias-en-espana-2026",
    primaryQuery: "primeros 30 días en España checklist",
    queries: [
      "primeros 30 días en España checklist",
      "NIE empadronamiento TIE extranjería",
      "abrir cuenta bancaria España extranjero",
      "cita extranjería tras llegada España",
      "seguro médico residencia España",
      "empadronamiento obligatorio España",
    ],
    seoTitle: "Primeros 30 días en España 2026: TIE y padrón",
    seoDescription:
      "Tu primer mes en España con visado de residencia: TIE en un mes, tasa de 16,08 euros, empadronamiento, NIE, banco, alquiler y cuánto dinero llevar en 2026.",
  },

  // —— FR Afrique → France ——
  {
    path: "/fr",
    primaryQuery: "résidence France Maghreb 2026",
    queries: [
      "résidence France Maghreb 2026",
      "émigrer en France depuis le Maroc Algérie Tunisie",
      "VLS-TS France Afrique francophone",
      "Passeport Talent Maghreb 2026",
      "naturalisation France 5 ans Maghreb",
      "visa long séjour France Sénégal",
    ],
    seoTitle: "Afrique francophone → France 2026",
    seoDescription:
      "Hub Emigro FR: VLS-TS, Passeport Talent, naturalisation ~5 ans pour MA/DZ/TN/SN — sources officielles.",
  },
  {
    path: "/fr/wizard",
    primaryQuery: "wizard résidence France Maghreb",
    queries: [
      "wizard résidence France Maghreb",
      "quelle voie résidence France Maroc",
      "comparer Passeport Talent naturalisation France",
      "évaluateur parcours France Afrique",
      "Emigro wizard France sans pays choisi",
    ],
    seoTitle: "Wizard FR — résidence France",
    seoDescription:
      "Wizard Emigro FR: parcours VLS-TS / Talent / naturalisation pour passeports MA/DZ/TN/SN.",
  },
  {
    path: "/fr/assist",
    primaryQuery: "assist Emigro France spécialiste",
    queries: [
      "assist Emigro France spécialiste",
      "vérification dossier VLS-TS France",
      "consultation résidence France Maghreb",
      "aide Passeport Talent dossier",
    ],
    seoTitle: "Emigro Assist FR — spécialiste gratuit",
    seoDescription:
      "Emigro Assist FR : mise en relation gratuite avec un spécialiste du séjour en France. Pas un cabinet d’avocats.",
  },
  {
    path: "/fr/france",
    primaryQuery: "hub France résidence Afrique 2026",
    queries: [
      "hub France résidence Afrique 2026",
      "France destination Maghreb Sénégal",
      "programmes résidence France Emigro",
      "VLS-TS Passeport Talent hub France",
    ],
    seoTitle: "France — hub destination FR",
    seoDescription:
      "Hub France: VLS-TS, Passeport Talent, naturalisation. Liens guides Maghreb/Sénégal.",
  },
  {
    path: "/fr/maroc",
    primaryQuery: "Maroc vers France résidence 2026",
    queries: [
      "Maroc vers France résidence 2026",
      "émigrer en France depuis le Maroc",
      "visa long séjour France Marocains",
      "Passeport Talent depuis Maroc",
      "hub Maroc Emigro France",
    ],
    seoTitle: "Maroc → France 2026",
    seoDescription:
      "Hub Maroc→France: visa court ≠ résidence, VLS-TS, Talent, naturalisation ~5 ans.",
  },
  {
    path: "/fr/algerie",
    primaryQuery: "Algérie vers France résidence 2026",
    queries: [
      "Algérie vers France résidence 2026",
      "émigrer en France depuis l’Algérie",
      "VLS-TS Algérie France",
      "Passeport Talent Algériens",
      "apostille Algérie 2026 France",
      "hub Algérie Emigro France",
    ],
    seoTitle: "Algérie → France 2026",
    seoDescription:
      "Hub Algérie→France: VLS-TS, Talent, apostille (HCCH 2026). Naturalisation ~5 ans.",
  },
  {
    path: "/fr/tunisie",
    primaryQuery: "Tunisie vers France résidence 2026",
    queries: [
      "Tunisie vers France résidence 2026",
      "émigrer en France depuis la Tunisie",
      "VLS-TS Tunisie France",
      "Passeport Talent Tunisiens",
      "hub Tunisie Emigro France",
    ],
    seoTitle: "Tunisie → France 2026",
    seoDescription:
      "Hub Tunisie→France: VLS-TS, Passeport Talent, naturalisation ~5 ans.",
  },
  {
    path: "/fr/senegal",
    primaryQuery: "Sénégal vers France résidence 2026",
    queries: [
      "Sénégal vers France résidence 2026",
      "émigrer en France depuis le Sénégal",
      "VLS-TS Sénégal France",
      "Passeport Talent Sénégalais",
      "hub Sénégal Emigro France",
    ],
    seoTitle: "Sénégal → France 2026",
    seoDescription:
      "Hub Sénégal→France: VLS-TS, Talent, naturalisation ~5 ans — sources officielles.",
  },
  {
    path: "/fr/guides/residence-france-depuis-maroc-2026",
    guideSlug: "residence-france-depuis-maroc-2026",
    primaryQuery: "résidence France Marocains 2026",
    queries: [
      "résidence France Marocains 2026",
      "visa long séjour France depuis Maroc",
      "Passeport Talent Maroc France",
      "VLS-TS Marocains démarches",
      "émigrer France depuis Casablanca Rabat",
      "consulat France Maroc résidence",
      "visa court séjour vs VLS-TS Maroc",
    ],
    seoTitle: "Résidence en France depuis le Maroc 2026",
    seoDescription:
      "Visa et VLS-TS pour vivre en France depuis le Maroc: Talent, salarié, étudiant. Naturalisation ~5 ans + B2, pas un raccourci 2 ans.",
  },
  {
    path: "/fr/guides/residence-france-depuis-algerie-2026",
    guideSlug: "residence-france-depuis-algerie-2026",
    primaryQuery: "résidence France Algériens 2026",
    queries: [
      "résidence France Algériens 2026",
      "VLS-TS Algérie France 2026",
      "Passeport Talent Algérie",
      "émigrer en France depuis l’Algérie démarches",
      "apostille documents Algérie France",
      "visa long séjour Algériens",
    ],
    seoTitle: "Résidence en France depuis l'Algérie 2026",
    seoDescription:
      "Algérie → France 2026: VLS-TS, Passeport Talent, apostille. Naturalisation ~5 ans + B2 — pas un raccourci de 2 ans. Sources service-public.",
  },
  {
    path: "/fr/guides/residence-france-depuis-tunisie-2026",
    guideSlug: "residence-france-depuis-tunisie-2026",
    primaryQuery: "résidence France Tunisiens 2026",
    queries: [
      "résidence France Tunisiens 2026",
      "VLS-TS Tunisie France",
      "Passeport Talent Tunisie",
      "émigrer en France depuis Tunis",
      "visa long séjour Tunisiens 2026",
      "consulat France Tunisie résidence",
    ],
    seoTitle: "Résidence en France depuis la Tunisie 2026",
    seoDescription:
      "Visa et VLS-TS pour vivre en France depuis la Tunisie: Passeport Talent, salarié, étudiant. Naturalisation ~5 ans + B2 (service-public).",
  },
  {
    path: "/fr/guides/residence-france-depuis-senegal-2026",
    guideSlug: "residence-france-depuis-senegal-2026",
    primaryQuery: "résidence France Sénégalais 2026",
    queries: [
      "résidence France Sénégalais 2026",
      "VLS-TS Sénégal France",
      "Passeport Talent Sénégal",
      "émigrer en France depuis Dakar",
      "visa long séjour Sénégalais 2026",
      "consulat France Sénégal résidence",
    ],
    seoTitle: "Résidence en France depuis le Sénégal 2026",
    seoDescription:
      "Visa et VLS-TS pour vivre en France depuis le Sénégal: Talent, salarié, étudiant. Naturalisation ~5 ans + B2, sources service-public.",
  },
  {
    path: "/fr/guides/residence-france-afrique-francophone-2026",
    guideSlug: "residence-france-afrique-francophone-2026",
    primaryQuery: "résidence France Afrique francophone 2026",
    queries: [
      "résidence France Afrique francophone 2026",
      "comparer Maghreb Sénégal résidence France",
      "VLS-TS Afrique francophone guide",
      "quelle voie résidence France MA DZ TN SN",
      "émigrer France depuis Afrique francophone",
    ],
    seoTitle: "Résidence France Afrique francophone 2026",
    seoDescription:
      "Pilier: résidence France pour MA/DZ/TN/SN — VLS-TS, Talent, naturalisation. Matrice origines.",
  },
  {
    path: "/fr/guides/passeport-talent-france-afrique-2026",
    guideSlug: "passeport-talent-france-afrique-2026",
    primaryQuery: "Passeport Talent France salaire 2026",
    queries: [
      "Passeport Talent France salaire 2026",
      "Passeport Talent 39582 euros",
      "titre Talent salarié qualifié France Maghreb",
      "Passeport Talent catégories 2026",
      "seuil salaire Talent France Afrique",
      "VLS-TS Passeport Talent consulat",
      "Talent passport France from Morocco Algeria",
    ],
    seoTitle: "Passeport Talent France 2026: seuil €39.582",
    seoDescription:
      "Passeport Talent France 2026 depuis le Maghreb ou le Sénégal : 39 582 € avec un master français, 59 373 € avec un diplôme étranger, famille et démarches.",
  },
  {
    path: "/fr/guides/naturalisation-france-afrique-2026",
    guideSlug: "naturalisation-france-afrique-2026",
    primaryQuery: "naturalisation France 5 ans Maghreb",
    queries: [
      "naturalisation France 5 ans Maghreb",
      "nationalité française après résidence Maghreb",
      "examen civique naturalisation France 2026",
      "B2 naturalisation France obligatoire",
      "timbre fiscal nationalité 255 euros",
      "naturalisation France pas 2 ans Maghreb",
      "délai naturalisation décret France 2026",
    ],
    seoTitle: "Naturalisation France 2026 — 5 ans, B2, civique",
    seoDescription:
      "Naturalisation française 2026 : 5 ans, B2, examen civique, timbre de 255 €. Qui est dispensé des 5 ans, dont le Sénégal, et pourquoi le Maghreb ne l'est pas.",
  },
  // —— Program pages ranking 30–75: RU query phrasing in titles (figures stay in the DB-backed body) ——
  {
    path: "/ru/cyprus/programs/cyprus-digital-nomad",
    programSlug: "cyprus-digital-nomad",
    primaryQuery: "виза цифрового кочевника кипр",
    queries: ["виза цифрового кочевника кипр", "digital nomad кипр 2026", "кипр digital nomad доход"],
    seoTitle: "Виза цифрового кочевника Кипр 2026: доход, сроки",
    seoDescription:
      "Виза цифрового кочевника на Кипре 2026: порог дохода, документы, подача через CRMD, сроки и продление. Разбор для паспортов RU/BY/UA/KZ.",
  },
  {
    path: "/ru/cyprus/programs/cyprus-category-f",
    programSlug: "cyprus-category-f",
    primaryQuery: "категория f кипр",
    queries: ["категория f кипр", "внж кипр категория f 2026", "категория f кипр доход"],
    seoTitle: "Категория F Кипр 2026: доход, документы, ПМЖ",
    seoDescription:
      "Категория F на Кипре 2026: доход из-за рубежа без права работы, документы, подача в CRMD, продление и путь к ПМЖ. Для паспортов RU/BY/UA/KZ.",
  },
  {
    path: "/ru/spain/programs/spain-student-visa",
    programSlug: "spain-student-visa",
    primaryQuery: "студенческая виза испания",
    queries: ["студенческая виза испания", "студенческая виза в испанию 2026", "учёба в испании внж"],
    seoTitle: "Студенческая виза Испания 2026: документы, сроки",
    seoDescription:
      "Студенческая виза в Испанию 2026: зачисление, подтверждение средств, страховка, подача в консульстве, работа во время учёбы и переход на ВНЖ.",
  },
  {
    path: "/ru/italy/programs/italy-student-visa",
    programSlug: "italy-student-visa",
    primaryQuery: "студенческая виза в италию",
    queries: ["студенческая виза в италию", "студенческая виза италия 2026", "universitaly виза"],
    seoTitle: "Студенческая виза Италия 2026: €10 179,85/год",
    seoDescription:
      "Виза D при зачислении: Universitaly, dichiarazione di valore, средства €10 179,85/год (MUR 2026/27); permesso per studio после въезда.",
  },
  {
    path: "/ru/germany/programs/germany-family-reunification",
    programSlug: "germany-family-reunification",
    primaryQuery: "воссоединение семьи германия",
    queries: ["воссоединение семьи германия", "воссоединение семьи в германии 2026", "виза жены в германию"],
    seoTitle: "Воссоединение семьи Германия 2026: документы",
    seoDescription:
      "Воссоединение семьи в Германии 2026: кто может приехать, язык, жильё и доход, документы, подача в посольстве и Ausländerbehörde. Для RU/BY/UA/KZ.",
  },
  {
    path: "/ru/germany/programs/germany-student-visa",
    programSlug: "germany-student-visa",
    primaryQuery: "студенческая виза германия",
    queries: ["студенческая виза германия", "студенческая виза в германию 2026", "блокированный счёт германия"],
    seoTitle: "Студенческая виза Германия 2026: блок-счёт, сроки",
    seoDescription:
      "Студенческая виза в Германию 2026: зачисление, блокированный счёт (Sperrkonto), страховка, запись в посольство, работа во время учёбы.",
  },
  {
    path: "/ru/hungary/programs/hungary-white-card",
    programSlug: "hungary-white-card",
    primaryQuery: "white card венгрия",
    queries: ["white card венгрия", "венгрия digital nomad 2026", "внж венгрии для удалёнщиков"],
    seoTitle: "White Card Венгрия 2026: ВНЖ для удалёнщиков",
    seoDescription:
      "White Card Венгрии 2026: ВНЖ для удалённой работы на иностранного работодателя, порог дохода, документы, подача в OIF, продление.",
  },
  {
    path: "/ru/greece/programs/greece-fip",
    programSlug: "greece-fip",
    primaryQuery: "внж греции пассивный доход",
    queries: ["внж греции пассивный доход", "fip греция 2026", "financially independent person греция"],
    seoTitle: "ВНЖ Греции FIP 2026: пассивный доход, документы",
    seoDescription:
      "ВНЖ Греции для финансово независимых (FIP) 2026: пассивный доход, страховка, документы, национальная виза D и ВНЖ (migration.gov.gr).",
  },
  {
    path: "/ru/estonia/programs/estonia-digital-nomad",
    programSlug: "estonia-digital-nomad",
    primaryQuery: "виза цифрового кочевника эстония",
    queries: ["виза цифрового кочевника эстония", "digital nomad эстония 2026", "эстония d-виза удалённая работа"],
    seoTitle: "Виза цифрового кочевника Эстония 2026: доход, сроки",
    seoDescription:
      "Виза цифрового кочевника Эстонии 2026: порог дохода, удалённая работа, документы, подача через politsei.ee и консульства. Разбор для RU/BY/UA/KZ.",
  },
  {
    path: "/ru/spain/programs/spain-family-reunification",
    programSlug: "spain-family-reunification",
    primaryQuery: "воссоединение семьи испания",
    queries: ["воссоединение семьи испания", "reagrupación familiar испания 2026", "воссоединение семьи в испании документы"],
    seoTitle: "Воссоединение семьи Испания 2026: документы",
    seoDescription:
      "Воссоединение семьи в Испании (reagrupación familiar) 2026: кто может подать, средства и жильё, документы, сроки, подача в extranjería.",
  },
  {
    path: "/ru/netherlands/programs/netherlands-startup-facilitator",
    programSlug: "netherlands-startup-facilitator",
    primaryQuery: "стартап виза нидерланды",
    queries: ["стартап виза нидерланды", "startup visa нидерланды 2026", "фасилитатор нидерланды ind"],
    seoTitle: "Стартап-виза Нидерланды 2026: фасилитатор, сроки",
    seoDescription:
      "Стартап-виза Нидерландов 2026: аккредитованный фасилитатор, инновационный продукт, средства на год, подача в IND и переход на self-employed.",
  },
  {
    path: "/ru/estonia/programs/estonia-e-residency-ou",
    programSlug: "estonia-e-residency-ou",
    primaryQuery: "e-residency эстония",
    queries: ["e-residency эстония", "е-резидентство эстонии 2026", "e-residency это внж"],
    seoTitle: "E-residency Эстония 2026: не ВНЖ, что даёт",
    seoDescription:
      "E-residency Эстонии 2026: цифровая ID для компании и подписи, не ВНЖ и не право жить в ЕС. Что даёт, как оформить, где забрать карту.",
  },
  {
    path: "/ru/denmark/programs/denmark-work-permit",
    programSlug: "denmark-work-permit",
    primaryQuery: "fast track scheme denmark",
    queries: [
      "fast track scheme denmark",
      "fast track visa",
      "work permit denmark",
      "denmark work permit",
      "pay limit scheme denmark",
      "positive list denmark",
      "работа в дании от прямого работодателя",
      "pay limit scheme дания",
      "siri pay limit dkk 552000",
    ],
    seoTitle: "Denmark work permit 2026: рабочий ВНЖ Дании, SIRI",
    seoDescription:
      "Рабочий ВНЖ Дании (Denmark work permit): Pay Limit от DKK 552 000 в 2026, Fast-track у сертифицированного работодателя, сбор DKK 6 810. Нужен оффер.",
    pageH1: "Рабочий ВНЖ Дании (Denmark work permit): Pay Limit, Fast-track, Positive List",
  },
  {
    path: "/en/invest/malta",
    primaryQuery: "mprp malta",
    queries: [
      "mprp malta",
      "malta mprp",
      "malta pr",
      "malta permanent residence programme",
      "malta golden visa mprp",
    ],
    seoTitle: "MPRP Malta 2026: Malta Permanent Residence Programme",
    seoDescription:
      "MPRP Malta (Malta Permanent Residence Programme): assets, property or lease, contribution and fees — Residency Malta Agency. Malta PR route; RU/BY not eligible.",
  },
  {
    path: "/ru/norway/programs/norway-family-reunification",
    programSlug: "norway-family-reunification",
    primaryQuery: "воссоединение семьи норвегия udi",
    queries: [
      "norway family reunification",
      "воссоединение семьи в норвегии",
      "udi семейная иммиграция",
      "присоединение к супругу норвегия",
    ],
    seoTitle: "Воссоединение семьи в Норвегии 2026 — UDI",
    seoDescription:
      "Семейная иммиграция UDI: супруг, партнёр, ребёнок или другой родственник с резидентом в Норвегии. Residence permit или registration scheme — правила на udi.no.",
  },
  {
    path: "/ru/denmark/programs/denmark-supplementary-pay-limit",
    programSlug: "denmark-supplementary-pay-limit",
    primaryQuery: "supplementary pay limit дания 2026",
    queries: ["supplementary pay limit дания", "дания внж зарплата 446000", "pay limit ниже 552000"],
    seoTitle: "Supplementary Pay Limit Дания 2026: DKK 446 000",
    seoDescription:
      "Supplementary Pay Limit Дании 2026: от DKK 446 000 в год, Jobnet и EURES, полная занятость. Сбор SIRI DKK 6 810. Отдельная схема со своими условиями.",
  },
  {
    path: "/ru/denmark/programs/denmark-positive-list",
    programSlug: "denmark-positive-list",
    primaryQuery: "positive list дания 2026",
    queries: ["positive list дания", "дефицитные профессии дания внж", "skilled work дания siri"],
    seoTitle: "Positive List Дания 2026: два списка SIRI",
    seoDescription:
      "Positive List Дании 2026: рабочий ВНЖ, если должность в списке SIRI. Высшее образование обычно 1 месяц, skilled work обычно 3 месяца, сбор DKK 6 810.",
  },
  {
    path: "/ru/denmark/programs/denmark-fast-track",
    programSlug: "denmark-fast-track",
    primaryQuery: "fast-track дания siri",
    queries: ["fast-track дания", "сертифицированный работодатель siri", "fast track scheme denmark"],
    seoTitle: "Fast-track Дания 2026: работодатель SIRI",
    seoDescription:
      "Fast-track Дании 2026: ВНЖ через работодателя, сертифицированного SIRI. Pay limit track обычно 1 месяц, supplementary track 2 месяца, сбор DKK 6 810.",
  },
  {
    path: "/ru/poland/programs/poland-eu-blue-card",
    programSlug: "poland-eu-blue-card",
    primaryQuery: "eu blue card польша 2026",
    queries: ["eu blue card польша 2026", "blue card зарплата польша pln"],
    seoTitle: "EU Blue Card Польша 2026 — порог PLN",
    seoDescription:
      "EU Blue Card Польша 2026: выпускник вуза, квалифицированная работа, порог 150% средней GUS (ориентир PLN 13 041/мес на странице). Виза D + karta pobytu.",
  },
  {
    path: "/ru/czechia/programs/czechia-eu-blue-card",
    programSlug: "czechia-eu-blue-card",
    primaryQuery: "eu blue card чехия 2026",
    queries: ["eu blue card чехия 2026", "blue card зарплата чехия czk"],
    seoTitle: "EU Blue Card Чехия 2026 — порог CZK",
    seoDescription:
      "EU Blue Card Чехия 2026: диплом, pracovní smlouva, порог CZK 73 823 в месяц брутто с 1 мая 2026 года. Заявления граждан РФ и Беларуси посольства не принимают.",
  },
  {
    path: "/ru/austria/programs/austria-eu-blue-card",
    programSlug: "austria-eu-blue-card",
    primaryQuery: "eu blue card австрия 2026",
    queries: ["eu blue card австрия 2026", "blue card зарплата австрия"],
    seoTitle: "EU Blue Card Австрия 2026 — порог €",
    seoDescription:
      "EU Blue Card Австрия: диплом, трудовой договор, зарплата от €55 678 в год, с 2027 года от €57 791. Альтернатива RWR от €3 465, с 2027 года €3 705 в месяц.",
  },
  {
    path: "/ru/slovenia/programs/slovenia-family-reunification",
    programSlug: "slovenia-family-reunification",
    primaryQuery: "воссоединение семьи словения 2026",
    queries: ["воссоединение семьи словения 2026", "семья digital nomad словения"],
    seoTitle: "Воссоединение семьи в Словении 2026",
    seoDescription:
      "Воссоединение семьи в Словении 2026: к DN или иному резиденту. Для digital nomads GOV.SI отмечает облегчённый режим, без ожидания стажа спонсора.",
  },
  {
    path: "/ru/slovenia/programs/slovenia-self-employed-sp",
    programSlug: "slovenia-self-employed-sp",
    primaryQuery: "словения внж самозанятость s.p. 2026",
    queries: ["словения внж самозанятость s.p.", "s.p. словения внж 2026"],
    seoTitle: "ВНЖ Словения s.p. самозанятость 2026",
    seoDescription:
      "ВНЖ Словении через s.p. (самозанятость) 2026: регистрация s.p. и temporary residence. Normirani ≈ 4% PIT, взносы ZZZS отдельно. Сроки ориентир 1–3 месяца.",
  },
  {
    path: "/ru/austria/programs/austria-family-reunification",
    programSlug: "austria-family-reunification",
    primaryQuery: "воссоединение семьи австрия 2026",
    queries: ["воссоединение семьи австрия 2026", "семья австрия сроки виза"],
    seoTitle: "Воссоединение семьи в Австрии 2026",
    seoDescription:
      "Воссоединение семьи в Австрии 2026: спонсор с легальным статусом, достаточный доход и жильё. Ориентир по срокам: 2–6 недель на визу плюс 5–12 месяцев.",
  },
  {
    path: "/ru/austria/programs/austria-rwr-card",
    programSlug: "austria-rwr-card",
    primaryQuery: "rwr card австрия 2026 зарплата",
    queries: [
      "rwr card австрия 2026",
      "red white red card зарплата",
      "внж австрия other key workers",
      "rwr card порог 2026",
    ],
    seoTitle: "RWR Card Австрия 2026: от €3 465/мес",
    seoDescription:
      "Red-White-Red Card Австрия 2026: оффер, AMS, Other Key Workers от €3 465 в месяц брутто, с января 2027 года от €3 705. Для RU/BY/UA/KZ.",
  },
  {
    path: "/ru/portugal/programs/portugal-family-reunification",
    programSlug: "portugal-family-reunification",
    primaryQuery: "aima воссоединение семьи португалия",
    queries: ["aima воссоединение семьи", "воссоединение семьи португалия 2026"],
    seoTitle: "Воссоединение семьи в Португалии — AIMA",
    seoDescription:
      "Воссоединение семьи в Португалии 2026: к резиденту или гражданину. После визы D — запись в AIMA; ориентир 2–6 недель + 2–4 месяца, карта 3–6 месяцев.",
  },
];

export function getLongTailByGuideSlug(slug: string): QueryLongTailTarget | undefined {
  return QUERY_LONG_TAIL_TARGETS.find((t) => t.guideSlug === slug);
}

export function getLongTailByPath(path: string): QueryLongTailTarget | undefined {
  return QUERY_LONG_TAIL_TARGETS.find((t) => t.path === path);
}

export function getLongTailByProgramSlug(slug: string): QueryLongTailTarget | undefined {
  return QUERY_LONG_TAIL_TARGETS.find((t) => t.programSlug === slug);
}
