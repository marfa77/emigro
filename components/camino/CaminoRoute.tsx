"use client";

import Image from "next/image";
import { useState } from "react";
import { CAMINO_VIGO_START_DAY, caminoKmLeft, getCaminoDays } from "@/lib/camino/community";
import { CAMINO_ROUTE_STARTS, caminoRouteIntro } from "@/lib/camino/hub-copy";
import type { CaminoHubLocale } from "@/lib/camino/types";

type Props = {
  locale?: CaminoHubLocale;
};

export function CaminoRoute({ locale = "ru" }: Props) {
  const [firstDay, setFirstDay] = useState<number>(1);
  const days = getCaminoDays(locale).filter((row) => row.day >= firstDay);
  const starts = CAMINO_ROUTE_STARTS[locale];
  const isEn = locale === "en";

  return (
    <div>
      <fieldset className="mt-6 grid max-w-md grid-cols-2 gap-1 rounded-2xl bg-azulejo-50 p-1">
        <legend className="sr-only">{isEn ? "How much of the walk" : "Сколько идёте"}</legend>
        {starts.map((start) => (
          <label
            key={start.firstDay}
            className="cursor-pointer rounded-xl px-4 py-2.5 text-azulejo-900 has-[:checked]:bg-azulejo-900 has-[:checked]:text-white has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-azulejo-600"
          >
            <input
              type="radio"
              name="camino-start"
              className="sr-only"
              checked={firstDay === start.firstDay}
              onChange={() => setFirstDay(start.firstDay)}
            />
            <span className="block font-semibold">{start.label}</span>
            <span className="block text-sm opacity-80">{start.detail}</span>
          </label>
        ))}
      </fieldset>

      <p className="mt-4 max-w-xl text-granite-700" aria-live="polite">
        {caminoRouteIntro(locale, firstDay)}
      </p>

      <ol className="relative mt-8 before:absolute before:bottom-10 before:left-[35px] before:top-4 before:w-1.5 before:bg-eletrico-400 sm:before:left-[45px]">
        {days.map((row) => (
          <li
            key={row.day}
            className="relative grid grid-cols-[76px_1fr] gap-x-4 pb-9 sm:grid-cols-[96px_1fr] sm:gap-x-7 lg:grid-cols-[96px_1fr_340px]"
          >
            <div className="flex h-[68px] flex-col items-center justify-center self-start rounded-lg bg-azulejo-900 text-eletrico-400 sm:h-[80px]">
              <span className="font-cal-display text-2xl font-bold leading-none tabular-nums sm:text-3xl">
                {caminoKmLeft(row.day, locale)}
              </span>
              <span className="mt-1 text-xs text-white">{isEn ? "km" : "км"}</span>
            </div>
            <div className="min-w-0">
              <p className="text-[15px] text-granite-700">
                {isEn ? `Day ${row.day}, ${row.date}` : `День ${row.day}, ${row.date}`}
              </p>
              <h3 className="mt-0.5 text-xl font-bold leading-snug text-granite-900 sm:text-2xl">
                {row.from} – {row.to}
              </h3>
              <p className="mt-1 font-semibold text-azulejo-700">{row.distance}</p>
              <p className="mt-1.5 max-w-lg leading-relaxed text-granite-700">{row.note}</p>
            </div>
            {row.photo ? (
              <figure className="col-start-2 mt-4 lg:col-start-3 lg:row-start-1 lg:mt-0">
                <Image
                  src={row.photo.src}
                  alt={row.photo.alt}
                  width={680}
                  height={453}
                  sizes="(min-width: 1024px) 340px, 80vw"
                  className="aspect-[3/2] w-full rounded-lg object-cover"
                />
                <figcaption className="mt-1.5 text-xs text-granite-500">
                  {isEn ? "Photo: " : "Фото: "}
                  <a href={row.photo.creditHref} className="underline underline-offset-2 hover:text-granite-900">
                    {row.photo.credit}
                  </a>
                </figcaption>
              </figure>
            ) : null}
          </li>
        ))}
        <li className="relative grid grid-cols-[76px_1fr] items-center gap-x-4 sm:grid-cols-[96px_1fr] sm:gap-x-7">
          <div className="flex h-[68px] items-center justify-center rounded-lg bg-eletrico-400 font-cal-display text-3xl font-bold text-azulejo-900 sm:h-[80px]">
            0
          </div>
          <p className="text-xl font-bold text-granite-900 sm:text-2xl">
            {isEn ? "Santiago de Compostela, Praza do Obradoiro" : "Сантьяго-де-Компостела, площадь Обрадойро"}
          </p>
        </li>
      </ol>
    </div>
  );
}