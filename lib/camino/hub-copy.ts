import type { CaminoHubLocale } from "@/lib/camino/types";

export const CAMINO_ROUTE_STARTS: Record<
  CaminoHubLocale,
  readonly { firstDay: number; label: string; detail: string }[]
> = {
  ru: [
    { firstDay: 1, label: "Весь путь", detail: "12 дней из Порту" },
    { firstDay: 8, label: "Часть пути", detail: "5 дней из Виго" },
  ],
  en: [
    { firstDay: 1, label: "Full walk", detail: "12 days from Porto" },
    { firstDay: 8, label: "Last stretch", detail: "5 days from Vigo" },
  ],
} as const;

export const CAMINO_BEFORE_YOU_DECIDE: Record<
  CaminoHubLocale,
  readonly { q: string; a: string }[]
> = {
  ru: [
    {
      q: "Это платный тур?",
      a: "Нет, участие бесплатное. Организатор не берёт денег и ничего не собирает на поход. Гида нет, ночлег каждый бронирует и оплачивает сам. Днём идём кто как хочет, вечером можно поужинать вместе.",
    },
    {
      q: "Сколько каждый потратит на себя?",
      a: "По расчётам из гайда, €500–690 за двенадцать дней с ночлегом в альберге или €1 140–1 610 с отдельными комнатами. Это ваши личные расходы: ночлег, еда, две лодки и автобус обратно в Порту. Платите напрямую альберге, кафе и перевозчикам.",
    },
    {
      q: "Справлюсь, если никогда так не ходил?",
      a: "Автор гайда тоже идёт впервые. В день выходит 15–27 км, серьёзный подъём один, на десятый день. Идти можно в своём темпе: догонять никого не нужно.",
    },
    {
      q: "Что забронировать заранее?",
      a: "К началу марта ночлег в Ойе или Моугаше и в Сантьяго. Лодку по Улье примерно за неделю, когда известно время прилива. Остальное за день-два.",
    },
  ],
  en: [
    {
      q: "Is this a paid tour?",
      a: "No. Joining is free. Nobody collects money for the walk. There is no guide: everyone books and pays for their own bed. Walk your own pace by day; meet for dinner if you like.",
    },
    {
      q: "What will each person spend?",
      a: "From the guide budget, about €500–690 for twelve days in albergues, or €1,140–1,610 with private rooms. That is personal spend: beds, food, both boat crossings, and the bus back to Porto. Pay albergues, cafés, and operators directly.",
    },
    {
      q: "Can I do this if I have never walked multi-day hikes?",
      a: "The guide author is walking for the first time too. Days are 15–27 km with one serious climb on day ten. Go at your own speed: no one needs to keep up with anyone else.",
    },
    {
      q: "What should I book ahead?",
      a: "By early March, secure beds in Oia or Molexo and in Santiago. Book the Ulla boat about a week ahead once tide times are clear. Everything else one or two days in advance is usually enough.",
    },
  ],
} as const;

export function caminoRouteIntro(locale: CaminoHubLocale, firstDay: number): string {
  if (locale === "en") {
    return firstDay === 1
      ? "Blue waymarks along the trail show how many walking kilometres remain to Santiago."
      : "Arrive in Vigo the day before, 21 April. From here it is just over 100 km on foot: enough for the Compostela if you collect two stamps each day.";
  }
  return firstDay === 1
    ? "На синих табличках, как на столбах вдоль тропы, видно, сколько километров пешком осталось до Сантьяго."
    : "До Виго удобно добраться накануне, 21 апреля. Отсюда до Сантьяго чуть больше ста километров пешком: этого хватает для Компостелы, если собирать по две печати в день.";
}