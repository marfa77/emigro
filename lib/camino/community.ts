import type { Metadata } from "next";
import { CAMINO_DAYS_EN } from "@/lib/camino/days-en";
import type { CaminoDay, CaminoHubLocale } from "@/lib/camino/types";
import { CAMINO_STORY_GUIDE_SLUG } from "@/lib/stories/submit-context";
import { pageUrl } from "@/lib/seo";

/**
 * Single `event_going.event_slug` for every Camino hub locale (/ru/camino, /en/camino, …).
 * `GoingBlock` loads and writes this slug only; UI language does not fork the participant list.
 */
export const CAMINO_COMMUNITY_GOING_SLUG = "camino-porto-apr-2027";

export const CAMINO_TELEGRAM_GROUP_URL = "https://t.me/+4f0nrnkqeq1kYjYy";

export const CAMINO_TELEGRAM_BOT_URL = "https://t.me/emigro_chat_bot?start=camino_apr2027";

export const CAMINO_GUIDE_SLUG = CAMINO_STORY_GUIDE_SLUG;

export { CAMINO_STORY_GUIDE_SLUG_EN as CAMINO_GUIDE_SLUG_EN } from "@/lib/stories/submit-context";

export const CAMINO_HUB_PATH_RU = "/ru/camino";
export const CAMINO_HUB_PATH_EN = "/en/camino";

/** @deprecated Prefer caminoHubPath(locale) */
export const CAMINO_HUB_PATH = CAMINO_HUB_PATH_RU;

export function caminoHubPath(locale: CaminoHubLocale): string {
  return locale === "en" ? CAMINO_HUB_PATH_EN : CAMINO_HUB_PATH_RU;
}

export function caminoHubAlternates(locale: CaminoHubLocale): Metadata["alternates"] {
  const ruUrl = pageUrl(CAMINO_HUB_PATH_RU);
  const enUrl = pageUrl(CAMINO_HUB_PATH_EN);
  const canonical = locale === "en" ? enUrl : ruUrl;
  return {
    canonical,
    languages: {
      ru: ruUrl,
      "ru-RU": ruUrl,
      en: enUrl,
      "x-default": enUrl,
    },
  };
}

/** Dedicated OG share card — not the default visa hero. */
export const CAMINO_OG_IMAGE = "/images/og/camino-porto-spring-2027.jpg";

export const CAMINO_VIKTORIA_STORY_SLUG = "viktoria-khlystun-camino-porto";
export const CAMINO_IRINA_STORY_SLUG = "irina-savina-camino-norte";

/** The day whose start is Vigo: the last 100 km, enough for the Compostela, begin here. */
export const CAMINO_VIGO_START_DAY = 8;

export type { CaminoDay, CaminoHubLocale, CaminoPhoto } from "@/lib/camino/types";

export const CAMINO_DAYS: CaminoDay[] = [
  {
    day: 1,
    date: "чт, 15 апреля",
    from: "Порту",
    to: "Вила-ду-Конде",
    walkKm: 27.5,
    distance: "27,5 км",
    note: "От собора Sé вниз к реке, мимо маяка и дальше по деревянным настилам вдоль океана. Если доехать на метро до Matosinhos Sul, останется 18,5 км.",
  },
  {
    day: 2,
    date: "пт, 16 апреля",
    from: "Вила-ду-Конде",
    to: "Мариньяш",
    walkKm: 24.5,
    distance: "24,5 км",
    note: "Пляжи Повуа-де-Варзин и старые мельницы на дюнах Апулии.",
  },
  {
    day: 3,
    date: "сб, 17 апреля",
    from: "Мариньяш",
    to: "Виана-ду-Каштелу",
    walkKm: 20.8,
    distance: "20,8 км",
    note: "Лесные тропы, мост Эйфеля через Лиму, вечером фуникулёр к базилике Санта-Лузия.",
    photo: {
      src: "/images/community-notes/dest-viana-santa-luzia.webp",
      alt: "Базилика Санта-Лузия над Виана-ду-Каштелу",
      credit: "Krzysztof Golik, CC BY-SA 4.0",
      creditHref: "https://commons.wikimedia.org/wiki/File:Monte_de_Santa_Luzia_sanctuary_in_Viana_do_Castelo_05.jpg",
    },
  },
  {
    day: 4,
    date: "вс, 18 апреля",
    from: "Виана-ду-Каштелу",
    to: "Каминья",
    walkKm: 26.8,
    distance: "26,8 км",
    note: "Пляж Моледу с фортом на острове и сосновый лес до устья Минью.",
  },
  {
    day: 5,
    date: "пн, 19 апреля",
    from: "Каминья",
    to: "Ойя или Моугаш",
    walkKm: 23.5,
    distance: "23,5 км и 10 минут на лодке",
    note: "Утром лодка через Минью, и вы в Испании. Дальше монастырь Ойя прямо у прибоя.",
  },
  {
    day: 6,
    date: "вт, 20 апреля",
    from: "Моугаш",
    to: "А-Рамальоса",
    walkKm: 16,
    distance: "16 км",
    note: "Короткий день для ног: маяк Силлейро и крепость в Байоне.",
  },
  {
    day: 7,
    date: "ср, 21 апреля",
    from: "А-Рамальоса",
    to: "Виго",
    walkKm: 21.7,
    distance: "21,7 км",
    note: "По берегу через пляж Самиль, на горизонте острова Сиес.",
  },
  {
    day: 8,
    date: "чт, 22 апреля",
    from: "Виго",
    to: "Редондела",
    walkKm: 15.4,
    distance: "15,4 км",
    note: "Лесная тропа над заливом. В Редонделе берег сливается с центральным путём.",
  },
  {
    day: 9,
    date: "пт, 23 апреля",
    from: "Редондела",
    to: "Понтеведра",
    walkKm: 19.8,
    distance: "19,8 км",
    note: "Средневековый мост Понте-Сампайо и церковь в форме ракушки.",
  },
  {
    day: 10,
    date: "сб, 24 апреля",
    from: "Понтеведра",
    to: "Арментейра",
    walkKm: 20.5,
    distance: "20,5 км",
    note: "Начинается Духовный вариант. Амбары над водой в Комбарро, потом подъём около 400 м к монастырю, единственный серьёзный за весь путь.",
  },
  {
    day: 11,
    date: "вс, 25 апреля",
    from: "Арментейра",
    to: "Виланова-де-Ароса",
    walkKm: 23.4,
    distance: "23,4 км",
    note: "Тропа вдоль ручья и старых мельниц, виноградники Альбариньо, берег залива.",
  },
  {
    day: 12,
    date: "пн, 26 апреля",
    from: "Виланова-де-Ароса",
    to: "Сантьяго",
    walkKm: 26.5,
    distance: "26–27 км и 28 км на лодке",
    note: "Лодка по реке Улья мимо каменных крестов, Падрон и площадь Обрадойро. Если прилив поздний, ночёвка в Падроне и вход в Сантьяго утром 27-го.",
  },
];

export function getCaminoDays(locale: CaminoHubLocale): CaminoDay[] {
  return locale === "en" ? CAMINO_DAYS_EN : CAMINO_DAYS;
}

/** Walking kilometres left to Santiago at the start of each day, as on the Galician waymarks. */
export function caminoKmLeft(day: number, locale: CaminoHubLocale = "ru"): number {
  const days = getCaminoDays(locale);
  return Math.round(days.filter((row) => row.day >= day).reduce((sum, row) => sum + row.walkKm, 0));
}
