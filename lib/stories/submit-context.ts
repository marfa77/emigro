/** Guide slug that opens the Camino / pilgrimage story flow (not relocation role + country). */
export const CAMINO_STORY_GUIDE_SLUG = "put-santyago-porto-camino-portugues-2026";

export type StorySubmitVariant = "relocation" | "camino";

export function getStorySubmitVariant(guideSlug: string): StorySubmitVariant {
  if (guideSlug.trim() === CAMINO_STORY_GUIDE_SLUG) return "camino";
  return "relocation";
}

export const CAMINO_ROUTE_OPTIONS = [
  "Camino Portugués (из Порту)",
  "Camino Portugués da Costa",
  "Camino Francés / другой маршрут",
  "Другой",
] as const;

export type CaminoRouteOption = (typeof CAMINO_ROUTE_OPTIONS)[number];

export const STORY_SUBMIT_PAGE_COPY: Record<
  StorySubmitVariant,
  { metadataTitle: string; metadataDescription: string; heading: string; intro: string }
> = {
  relocation: {
    metadataTitle: "Поделиться историей релокации",
    metadataDescription:
      "Отправьте личный кейс переезда: успех, провал, спорное мнение или лайфхак. Emigro опубликует после модерации с вашим именем и ссылкой.",
    heading: "Расскажите свою историю",
    intro:
      "Четыре жанра на выбор. Обязательное поле «что бы сделали иначе» — чтобы следующий читатель не повторил ваши ошибки. Публикация после модерации; контакт не публикуем.",
  },
  camino: {
    metadataTitle: "Поделиться историей Camino",
    metadataDescription:
      "Отправьте личный дневник или короткий отчёт о прохождении Пути Сантьяго (Camino de Santiago). Emigro опубликует после модерации рядом с гайдом по маршруту из Порту.",
    heading: "Расскажите о своём Camino",
    intro:
      "Дневник по дням, сборы, темп, расходы — что поможет следующему паломнику. Поле «что бы сделали иначе» обязательно. Роль и страна переезда здесь не нужны. Публикация после модерации; контакт не публикуем.",
  },
};