import { NoteCard } from "@/components/satellite/NoteCard";
import type { CommunityNote } from "@/lib/community-notes/types";
import { satelliteHubUrl, satellitePillarUrl } from "@/lib/satellite/funnel-urls";

export function RelatedNotes({ notes }: { notes: CommunityNote[] }) {
  if (notes.length === 0) return null;

  return (
    <section
      className="mt-12 rounded-xl border border-slate-200 bg-slate-50/60 p-5 sm:p-6"
      aria-labelledby="related-heading"
    >
      <h2 id="related-heading" className="text-lg font-semibold text-slate-900 sm:text-xl">
        Следующий полезный шаг
      </h2>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">
        Откройте материал, который отвечает на ваш следующий вопрос по этой теме.
      </p>
      <ul className="mt-4 space-y-4">
        {notes.map((note) => (
          <li key={note.slug}>
            <NoteCard note={note} />
          </li>
        ))}
      </ul>
    </section>
  );
}

export function SatelliteValueProp({
  countryKey = "portugal",
}: {
  countryKey?: "portugal" | "spain" | "italy" | "thailand";
}) {
  const hubHref = satelliteHubUrl({ countryKey, placement: "satellite_hub", content: "value_prop" });
  const pillarHref = satellitePillarUrl({ countryKey, placement: "satellite_hub", content: "value_prop" });

  if (countryKey === "spain") {
    return (
      <section className="mt-6 rounded-xl border border-amber-100 bg-amber-50/60 p-4 text-sm leading-relaxed text-slate-700">
        <p>
          <strong className="text-slate-900">Зачем этот раздел:</strong> короткие ответы на частые вопросы из чатов
          релокантов — NIE, TIE, extranjería, аренда, банки. Без пересказа Telegram, с официальными ссылками.
        </p>
        <p className="mt-2">
          Полный коридор с новостями, wizard и digest — на{" "}
          <a href={hubHref} className="font-medium text-amber-900 underline hover:text-amber-950">
            emigro.online/ru/spain
          </a>
          . Подробный гид по ВНЖ:{" "}
          <a href={pillarHref} className="font-medium text-amber-900 underline hover:text-amber-950">
            Digital nomad Испания 2026
          </a>
          .
        </p>
      </section>
    );
  }

  if (countryKey === "italy") {
    return (
      <section className="mt-6 rounded-xl border border-emerald-100 bg-emerald-50/60 p-4 text-sm leading-relaxed text-slate-700">
        <p>
          <strong className="text-slate-900">Зачем этот раздел:</strong> короткие ответы на частые вопросы из чатов
          релокантов — codice fiscale, permesso, Questura, аренда, банки. Без пересказа Telegram, с официальными
          ссылками.
        </p>
        <p className="mt-2">
          Полный коридор с новостями, wizard и digest — на{" "}
          <a href={hubHref} className="font-medium text-emerald-900 underline hover:text-emerald-950">
            emigro.online/ru/italy
          </a>
          . Подробный гид по ВНЖ:{" "}
          <a href={pillarHref} className="font-medium text-emerald-900 underline hover:text-emerald-950">
            Digital nomad Италия 2026
          </a>
          .
        </p>
      </section>
    );
  }

  if (countryKey === "thailand") {
    return (
      <section className="mt-6 rounded-xl border border-indigo-100 bg-indigo-50/60 p-4 text-sm leading-relaxed text-slate-700">
        <p>
          <strong className="text-slate-900">Зачем этот раздел:</strong> практические сигналы о DTV, LTR, TM30,
          аренде, банках и жизни на Пхукете — без копирования Telegram и с проверкой по официальным источникам.
        </p>
        <p className="mt-2">
          Основной хаб —{" "}
          <a href={hubHref} className="font-medium text-indigo-900 underline hover:text-indigo-950">
            emigro.online/ru/thailand
          </a>
          . Подробный гид по ВНЖ:{" "}
          <a href={pillarHref} className="font-medium text-indigo-900 underline hover:text-indigo-950">
            Таиланд для россиян 2026
          </a>
          .
        </p>
      </section>
    );
  }

  return (
    <section className="mt-6 rounded-xl border border-teal-100 bg-teal-50/60 p-4 text-sm leading-relaxed text-slate-700">
      <p>
        <strong className="text-slate-900">Зачем этот раздел:</strong> короткие ответы на частые вопросы из чатов
        релокантов — NIF, AIMA, аренда, SNS, банки. Без пересказа Telegram, с официальными ссылками.
      </p>
      <p className="mt-2">
        Полный коридор с новостями, wizard и digest — на{" "}
        <a href={hubHref} className="font-medium text-teal-700 underline hover:text-teal-900">
          emigro.online/ru/portugal
        </a>
        . Подробный гид по ВНЖ:{" "}
        <a href={pillarHref} className="font-medium text-teal-700 underline hover:text-teal-900">
          D8 и D7 Португалия 2026
        </a>
        .
      </p>
    </section>
  );
}
