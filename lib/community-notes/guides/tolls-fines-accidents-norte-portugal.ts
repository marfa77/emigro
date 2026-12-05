/** Hand-curated guide — see lib/community-notes/editorial-presentation.ts for writing rules. */
import { flattenBodySections } from "@/lib/community-notes/editorial-quality";
import { glossaryForSlug } from "@/lib/community-notes/editorial-glossaries";
import { buildGlossarySection } from "@/lib/community-notes/glossary";
import { buildNoteHashtags } from "@/lib/community-notes/hashtags";
import { formatPracticeTakeaway } from "@/lib/community-notes/practice-format";
import { CAR_PORTUGAL_GUIDE_SLUG } from "@/lib/community-notes/guides/car-portugal-buy-rent-import";
import { DRIVING_LICENSE_GUIDE_SLUG } from "@/lib/community-notes/guides/driving-license-exchange";
import type { CommunityNoteFaq, ContentKind, NoteBodySection } from "@/lib/community-notes/types";

export const TOLLS_FINES_ACCIDENTS_GUIDE_SLUG =
  "platnye-dorogi-shtrafy-avariya-portugaliya-norte-2026";

const bodySections: NoteBodySection[] = [
  {
    ...buildGlossarySection(glossaryForSlug(TOLLS_FINES_ACCIDENTS_GUIDE_SLUG)!),
  },
  {
    heading: "Официально: как устроены платные дороги",
    section_kind: "official",
    paragraphs: [
      "Зачем читать: в Португалии большинство магистралей (autoestrada) платные, а на севере вы чаще всего ездите по A1, A3, A28 и бывшим SCUT — без понимания portagem легко накопить долг.",
      "Официально дороги делятся на с портами (portagens com barreiras) и полностью электронные (sem barreiras) — на электронных нужен способ оплаты (Via Verde и т.п., EasyToll/TollCard для иностранных номеров, постоплата CTT/Payshop для португальских без идентификатора); на участках со шлагбаумом оплату принимают на posto manual сразу.",
    ],
    bullets: [
      "Portagem — плата за проезд; на электронных участках нет шлагбаума, камера фиксирует matrícula.",
      "Via Verde — on-board unit (OBU) или подписка; списание с банковского счёта или pré-pago.",
      "EasyToll — регистрация иностранного номера с привязкой карты на 30 дней (CTT / pttolls.com). TollCard — предоплаченная карта на тот же номер (5–40 €); после активации баланс действует 1 год, не 30 дней.",
      "Posto de portagem manual — зелёная полоса «manual»; наличные или Multibanco на барьере.",
      "ASF (Autoridade de Supervisão de Seguros) — регулятор страховок; при ДТП сверяйте apólice и действующий comprovativo de seguro (carta verde, сертификат или aviso-recibo).",
    ],
  },
  {
    heading: "Официально: штрафы и оплата multas",
    section_kind: "official",
    paragraphs: [
      "Зачем читать: multa за скорость, неоплаченную portagem или парковку приходит отдельно от счёта за проезд — сроки и порталы разные.",
    ],
    bullets: [
      "Radar fixo/móvel — фиксация превышения; уведомление от ANSR/PSP с указанием срока оплаты coima по минимуму.",
      "Multa por portagem — на полностью электронных участках без идентификатора (только португальские номера) сумма появляется для оплаты через 48 рабочих часов; заплатить нужно в течение 15 рабочих дней с 0:00 дня после проезда (CTT/Payshop). После срока — coima минимум 5× ставка portagem, но не ниже 25 €, максимум — двойной минимум, плюс административные расходы; иностранные номера так через CTT не оплачивают — им нужен EasyToll или TollCard до поездки.",
      "Portal das Finanças — налоговые multas и часть административных; вход через NIF + senha.",
      "IMT — штрафы за техосмотр, права, регистрацию; проверка carta и IPO онлайн.",
      "Pagamento coima — в течение 15 рабочих дней с даты уведомления можно заплатить coima по минимуму — тогда custas не начисляют. Это не скидка 50%; после срока тот же минимум ещё доступен, но уже с custas (минимум 52,50 €), не juros.",
    ],
  },
  {
    heading: "Официально: что делать при acidente de viação",
    section_kind: "official",
    paragraphs: [
      "Зачем читать: при ДТП обязанности закреплены в Código da Estrada — от безопасности на месте до уведомления seguro в срок.",
    ],
    bullets: [
      "112 — единый номер; при ранениях INEM/бригада de emergência; при угрозе — GNR или PSP.",
      "Sinalização — triângulo, colete refletor, не стоять на полосе движения; на autoestrada — по возможности съехать на área de refúgio.",
      "Declaração amigável de acidente — двусторонний бланк (constatação amigável); заполняют оба водителя до отъезда.",
      "Seguro — уведомить seguradora как можно скорее, не позднее 8 дней с момента ДТП или когда узнали о нём (Decreto-Lei n.º 291/2007, art. 34.º; смотрите condições apólice). В машине нужен действующий comprovativo de seguro (carta verde, сертификат или aviso-recibo, в том числе в электронном виде), а не обязательно бумажный livro verde.",
      "GNR/PSP — вызывать при травмах, споре о виновности, подозрении на alcoolemia или если второй участник скрылся.",
    ],
  },
  {
    heading: "На практике: Norte — A1, A3, A28 и Via Verde",
    section_kind: "practice",
    paragraphs: [
      "Зачем читать: типичные маршруты релокантов в Norte — Porto ↔ Braga (A3), Porto ↔ Lisboa (A1), побережье A28; в @autolife_pt и @chatlisboa чаще всего спрашивают про первую поездку и счета за ex-Scut.",
    ],
    bullets: [
      "A1 Porto–Lisboa: смешанные участки; с Via Verde — полоса verde; без OBU регистрируйте номер на EasyToll до выезда.",
      "A3 Porto–Braga–Valença: традиционные praças de portagem (шлагбаумы Brisa), не полностью электронная дорога; полоса verde — только с идентификатором.",
      "A28 (Litoral Norte, бывшая SCUT): с 1 января 2025 года бесплатны только участки Esposende–Antas и Neiva–Darque (Lei n.º 37/2024); остальные trechos, включая путь к Porto (Póvoa de Varzim / Vila do Conde и IC24–Esposende), остаются платными.",
      "Via Verde для новичка: подписка Via Verde Autoestrada стоит 1,04 €/мес. (0,54 €/мес. с электронным извлечением) по тарифу 2026; договор online + OBU на morada через несколько рабочих дней; в rent-a-car OBU уже в машине — см. [гайд по машине](/notes/" + CAR_PORTUGAL_GUIDE_SLUG + ").",
      "Иностранные номера + radares: уведомление может прийти с задержкой; проверяйте matrícula на pttolls.com; права — [обмен ВУ](/notes/" + DRIVING_LICENSE_GUIDE_SLUG + ").",
    ],
  },
  {
    heading: "При ДТП: порядок действий на месте",
    section_kind: "practice",
    paragraphs: [
      "Зачем читать: в @lepta и @chatlisboa описывали мелкие ДТП на парковках Ribeira и на A3 — порядок действий снижает споры со страховой.",
    ],
    bullets: [
      "1. Безопасность: включить 4-way, colete, вынести людей за ограждение; на магистрали — 112, если машина не на acostamento.",
      "2. Фото: общий план, следы, номера, повреждения, дорожные знаки и разметка — до перемещения авто.",
      "3. Declaração amigável: бумажный бланк или приложение (DAAA digital, @por_tugal 12.2025); оба подписывают — без подписи страховая затягивает.",
      "4. Звонок seguro: номер на comprovativo de seguro / приложение; получить número de participação — без него нет ремонта.",
      "5. Полиция при отказе подписать amigável; иначе — только факты в бланке, копию фото — себе на e-mail.",
    ],
  },
  {
    heading: "Где официальные правила и жизнь расходятся",
    section_kind: "gap",
    bullets: [
      "На сайте коротко про сроки portagem, а у иностранного номера счёт или multa могут прийти с задержкой; для PT без OBU сумма в CTT/Payshop появляется через 48 рабочих часов — проверяйте matrícula на pttolls.com.",
      "Симулятор toll → реальный счёт Via Verde иногда выше из-за classe e peso.",
      "«Штраф придёт по почте» → уведомление в Via Verde app быстрее; без подписки — multa с наценкой.",
      "Declaração amigável «не обязательна» → без неё страховая тянет 3–6 месяцев (@autolife_pt).",
      "Radar 120 km/h → мобильные radares móveis на A3 ловят на спусках — на части trechos лимит бывает ниже табло.",
    ],
  },
  {
    heading: "Типичные ошибки релокантов",
    section_kind: "practice",
    bullets: [
      "Езда по verde без Via Verde/EasyToll — каждый проезд = multa; на A1 за выходные долг за неоплаченные проезды бывает заметным.",
      "Игнор писем «Portagens em dívida» — долг передают в взыскание; при rent-a-car в PT проблемы с депозитом.",
      "Уезд с места ДТП без amigável и без номера второго авто — страховая может отказать.",
      "Не звонить 112 при травмах «потом пожалеете» — без ocorrência полиции спор усложняется.",
      "Смешивать оплату multa в Finanças и portagem на одном портале — разные системы; просрочка coima = custas сверх минимума.",
    ],
  },
];

const keyTakeaways = [
  "Официально: большинство autoestradas в PT платные; на электронных участках — идентификатор, EasyToll/TollCard для иностранных номеров или постоплата CTT/Payshop в течение 15 рабочих дней для португальских без OBU; на шлагбаумах — posto manual сразу.",
  formatPracticeTakeaway({
    channels: ["autolife_pt"],
    period: "2025–2026",
    claim:
      "после покупки или аренды машины нужно сразу оформить Via Verde (транспондер) или EasyToll для иностранных номеров",
    forReader: "иначе штрафы (multas) за проезд по A1/A3 накапливаются незаметно — счёт может прийти через недели",
  }),
  "Официально: при ДТП — безопасность, 112 при травмах, declaração amigável и звонок seguro в срок по apólice.",
  "Расхождение: счёт за portagem на иностранный номер может прийти с задержкой — иностранные номера не постоплачивают через CTT; проверяйте matrícula на pttolls.com и оформляйте EasyToll заранее.",
];

const faq: CommunityNoteFaq[] = [
  {
    q: "Нужен ли Via Verde, если я езжу редко?",
    a: "По правилам на электронных участках нужен способ оплаты: Via Verde или другой идентификатор; для иностранных номеров — EasyToll или TollCard до въезда; для португальских номеров без идентификатора — постоплата в CTT/Payshop в течение 15 рабочих дней (сумма доступна через 48 рабочих часов). На участках со шлагбаумом оплату принимают на posto manual сразу. На практике для частых поездок по A3/A1 подписка Via Verde Autoestrada (1,04 €/мес. по тарифу 2026 + проезды) проще, чем рисковать multa.",
  },
  {
    q: "Как оплатить portagem на машине с иностранными номерами?",
    a: "Официально — EasyToll (pttolls.com / CTT, привязка карты на 30 дней) или TollCard (предоплата 5–40 €, баланс год с активации) до въезда на электронный участок. Постоплата CTT/Payshop для иностранных номеров не предусмотрена. На практике в @por_tugal советуют регистрировать номер заранее; после поездки проверять задолженность по matrícula на pttolls.com.",
  },
  {
    q: "Сколько стоит проезд Porto–Lisboa по A1?",
    a: "Ориентир [симулятора portagens.infraestruturasdeportugal.pt](https://portagens.infraestruturasdeportugal.pt/) — около €20–25 в одну сторону на легковой (classe 1), с Via Verde иногда дешевле. Точная сумма зависит от класса veículo и выбранных выездов.",
  },
  {
    q: "Как узнать о штрафе за скорость?",
    a: "Уведомление от ANSR/PSP по почте или через электронный адрес в Finanças. В течение 15 рабочих дней с даты уведомления можно заплатить coima по минимуму — тогда custas не начисляют; после срока тот же минимум с custas (минимум 52,50 €), не juros. На практике в autolife_pt рекомендуют держать morada в Finanças актуальной — иначе письмо запаздывает.",
  },
  {
    q: "Обязательно ли вызывать полицию при ДТП?",
    a: "Нет при лёгком столкновении без травм, если оба согласны и есть seguro. Да — при ранениях, пьяном водителе, отсутствии страховки или отказе подписать amigável. В Norte на трассах чаще GNR, в Porto/Braga городе — PSP.",
  },
  {
    q: "Что такое declaração amigável и где взять бланк?",
    a: "Двусторонняя constatação amigável — схема аварии и данные сторон. Бланк в seguro, на сайте seguradoras или приложениях (Fidelidade, Allianz). Заполняют на месте до отъезда; копию фото — себе и в страховую.",
  },
  {
    q: "Связано с покупкой машины и правами?",
    a: "Да: после matrícula подключите Via Verde на PT номер; права — [обмен водительских прав](/notes/" + DRIVING_LICENSE_GUIDE_SLUG + "); машина — [гайд по покупке и аренде](/notes/" + CAR_PORTUGAL_GUIDE_SLUG + "). Без действующей carta штраф отдельно от portagem.",
  },
];

export const TOLLS_FINES_ACCIDENTS_GUIDE = {
  slug: TOLLS_FINES_ACCIDENTS_GUIDE_SLUG,
  category: "Авто и права",
  content_kind: "guide" as ContentKind,
  title: "Платные дороги, штрафы и ДТП в Португалии 2026: Norte, Via Verde, multas",
  excerpt:
    "Portagem на A1/A3/A28, Via Verde и EasyToll, multas и radares, что делать при acidente: amigável, seguro, GNR. Практика @autolife_pt и @chatlisboa для Norte.",
  seo_title: "Платные дороги Португалия 2026 — штрафы, ДТП, Norte",
  seo_description:
    "Гайд по portagem, Via Verde, штрафам и ДТП в Португалии: A1 Porto–Lisboa, A3 Braga, ex-Scut, radares, declaração amigável и seguro. Norte и практика релокантов.",
  quick_answer:
    "Первый выезд из Porto на юг: на табло A1 мелькает «portagem», а в кармане — только наличные. Спокойно, это не ловушка специально для вас — большинство магистралей платные. На электронных участках нужны Via Verde, EasyToll/TollCard (иностранные номера) или постоплата CTT/Payshop в 15 рабочих дней (португальские без OBU); на шлагбаумах — posto manual сразу. На севере типичны commute Porto–Braga по A3 (praças, не полностью электронная); при ДТП: 112, фото, declaração amigável и звонок seguro.",
  body_sections: bodySections,
  body_paragraphs: flattenBodySections(bodySections),
  key_takeaways: keyTakeaways,
  faq,
  official_links: [
    { title: "Portugal Tolls (pttolls.com)", url: "https://www.pttolls.com/" },
    {
      title: "CTT — pagar portagens",
      url: "https://www.ctt.pt/particulares/pagamentos/pagar-servicos-portagens/portagens/",
    },
    { title: "Simulador portagens — IP", url: "https://portagens.infraestruturasdeportugal.pt/" },
    { title: "Via Verde", url: "https://www.viaverde.pt/" },
    { title: "ASF — Seguros", url: "https://www.asf.com.pt/" },
    { title: "ANSR — Segurança rodoviária", url: "https://www.ansr.pt/" },
    { title: "IMT — Infrações", url: "https://www.imt-ip.pt/" },
    { title: "112 — Emergência", url: "https://www.112.gov.pt/" },
  ],
  topic_tags: ["auto", "portugal"],
  hashtags: buildNoteHashtags({
    topicTags: ["auto", "portugal"],
    contentKind: "guide",
    extra: ["portagem", "viaverde", "multa", "дтп", "norte", "autolife"],
  }),
  source_channel: "chatlisboa+por_tugal+autolife_pt+lepta",
  source_label: "editorial:50-signals+voice-pass",
};

/** Cross-link slugs for related guides */
export const TOLLS_GUIDE_RELATED = [CAR_PORTUGAL_GUIDE_SLUG, DRIVING_LICENSE_GUIDE_SLUG];
