import { CAMINO_STORY_GUIDE_SLUG } from "@/lib/stories/submit-context";

/** Dedicated event_going slug — not mixed with Porto calendar Meetup slugs. */
export const CAMINO_COMMUNITY_GOING_SLUG = "camino-porto-apr-2027";

export const CAMINO_TELEGRAM_GROUP_URL = "https://t.me/+4f0nrnkqeq1kYjYy";

export const CAMINO_GUIDE_SLUG = CAMINO_STORY_GUIDE_SLUG;

export const CAMINO_HUB_PATH = "/ru/camino";

/** Dedicated OG share card — not the default visa hero. */
export const CAMINO_OG_IMAGE = "/images/og/camino-porto-spring-2027.jpg";

export const CAMINO_VIKTORIA_STORY_SLUG = "viktoria-khlystun-camino-porto";

export type CaminoDayRow = {
  day: number;
  dateLabel: string;
  segment: string;
  km: string;
  highlightVigo?: boolean;
};

export const CAMINO_SPRING_DAYS: CaminoDayRow[] = [
  { day: 1, dateLabel: "15.04", segment: "Порту → Вила-ду-Конде", km: "27,5 (18,5 от Matosinhos)" },
  { day: 2, dateLabel: "16.04", segment: "Вила-ду-Конде → Мариньяш (Эшпозенде)", km: "24,5" },
  { day: 3, dateLabel: "17.04", segment: "Мариньяш → Виана-ду-Каштелу", km: "20,8" },
  { day: 4, dateLabel: "18.04", segment: "Виана → Каминья", km: "26,8" },
  { day: 5, dateLabel: "19.04", segment: "Каминья → лодка → А-Гуарда → Ойя / Порту-Моугаш", km: "23,5 + 10 мин на лодке" },
  { day: 6, dateLabel: "20.04", segment: "Моугаш → Байона → А-Рамальоса", km: "16" },
  { day: 7, dateLabel: "21.04", segment: "А-Рамальоса → Виго", km: "21,7 по берегу", highlightVigo: true },
  { day: 8, dateLabel: "22.04", segment: "Виго → Редондела", km: "15,4" },
  { day: 9, dateLabel: "23.04", segment: "Редондела → Понтеведра", km: "19,8" },
  { day: 10, dateLabel: "24.04", segment: "Понтеведра → Комбарро → Арментейра", km: "20,5" },
  { day: 11, dateLabel: "25.04", segment: "Арментейра → Виланова-де-Ароса", km: "23,4" },
  { day: 12, dateLabel: "26.04 (+27.04)", segment: "Виланова → лодка Traslatio → Падрон → Сантьяго", km: "26–27 пешком + 28 на лодке" },
];