/**
 * Cyprus family reunification (Migration Department / CRMD).
 * Procedural facts only — no extra thresholds beyond emigro_programs seed and official portal.
 * Primary source: https://www.gov.cy/mip-md/ (verify in browser; automated fetch may hit WAF).
 */
const MIGRATION_DEPT_URL = "https://www.gov.cy/mip-md/";

const STEPS = [
  {
    title: "Кто спонсирует",
    body: "Заявку подаёт член семьи, который уже легально проживает на Кипре: супруг/партнёр, ребёнок или иной зависимый родственник по правилам Migration Department. Спонсор подтверждает действующий residence permit или иной легальный статус.",
  },
  {
    title: "Документы и родство",
    body: "Паспорт, документ о родстве (брак, рождение) с легализацией/апостилем при необходимости, справка о несудимости, медицинская страховка и подтверждение адреса спонсора. Точный чек-лист зависит от категории — сверяйте CRMD до подачи.",
  },
  {
    title: "Содержание и жильё",
    body: "Спонсор показывает доход и жильё, достаточные для иждивенцев. Расчёты зависят от состава семьи и типа ВНЖ спонсора — см. блок требований на этой странице и источники Migration Department.",
  },
  {
    title: "Подача",
    body: "Семейный маршрут оформляется в Civil Registry and Migration Department (Никосия и районные отделения). Сроки рассмотрения варьируются; после одобрения — регистрация Alien Registration Card (ARC) по правилам CRMD.",
  },
] as const;

const FAQ_GSC = [
  {
    q: "Какие документы для воссоединения семьи на Кипре?",
    a: "Обычно: паспорт заявителя, документ о родстве, справка о несудимости, страховка, подтверждение легального статуса и адреса спонсора. CRMD публикует списки по категориям на портале Migration Department.",
  },
  {
    q: "Можно ли получить ВНЖ на Кипре через воссоединение семьи?",
    a: "Да — это отдельный маршрут для иждивенцев легального резидента Кипра, не Digital Nomad и не Category F. Кипрский ВНЖ не равен безвизовому Шенгену.",
  },
  {
    q: "Где подавать заявление на воссоединение?",
    a: "В Civil Registry and Migration Department Кипра (часто Никосия). Запись и формы — на официальном портале Migration Department.",
  },
] as const;

export function CyprusFamilyReunificationRu({ slug }: { slug: string }) {
  if (slug !== "cyprus-family-reunification") return null;

  return (
    <section className="mt-12 space-y-8" aria-labelledby="cyprus-family-ru">
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <p className="text-sm font-semibold uppercase tracking-wide text-corridor-700">Воссоединение семьи</p>
        <h2 id="cyprus-family-ru" className="mt-1 text-3xl font-bold text-slate-900">
          Воссоединение семьи на Кипре: документы и подача
        </h2>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-slate-700">
          Программа для супруга, детей и других иждивенцев, когда спонсор уже легально живёт на Кипре. Это национальный
          маршрут CRMD, не шенгенская виза и не «турист → ВНЖ». Кипрский residence permit не заменяет отдельный шенген для
          поездок по ЕС.
        </p>

        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {STEPS.map((step) => (
            <article key={step.title} className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
              <h3 className="font-semibold text-slate-900">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-700">{step.body}</p>
            </article>
          ))}
        </div>

        <h3 className="mt-10 text-xl font-bold text-slate-900">Ответы на частые запросы</h3>
        <dl className="mt-4 space-y-4">
          {FAQ_GSC.map((item) => (
            <div key={item.q}>
              <dt className="font-medium text-slate-900">{item.q}</dt>
              <dd className="mt-1 text-sm leading-relaxed text-slate-700">{item.a}</dd>
            </div>
          ))}
        </dl>

        <p className="mt-6 text-xs text-slate-500">
          Официальный портал:{" "}
          <a href={MIGRATION_DEPT_URL} className="text-corridor-700 underline" rel="noopener noreferrer">
            Migration Department — gov.cy
          </a>
          . Emigro не юридическая консультация.
        </p>
      </div>
    </section>
  );
}