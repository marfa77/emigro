import type { Lang } from "@/lib/countries/copy";
import { COUNTRIES_BOT_HANDLE } from "@/lib/countries/map-landing";

export const MAP_LANDING_COPY = {
  en: {
    metaTitle: "Visited countries map in Telegram",
    metaDescription:
      "Free Telegram mini app: mark countries you’ve visited, compare with friends, and share unlock cards on Instagram or Telegram. No login outside Telegram.",
    h1: "Your visited-countries map, free in Telegram",
    lead:
      "Tap the countries you’ve been to, watch the count grow, and share a card each time you unlock a new one — with a photo, your country number, and a link for friends.",
    cta: "Open in Telegram",
    ctaHint: COUNTRIES_BOT_HANDLE,
    stepsTitle: "Start in 3 steps",
    steps: [
      { title: "Open the bot", body: `Start ${COUNTRIES_BOT_HANDLE} and open the mini app from the menu or button.` },
      { title: "Mark countries", body: "Tap the world map or search the list: been, lived, want to go, or passed through." },
      { title: "Share unlock cards", body: "Each new country triggers a story-sized card you can send in Telegram, save, or post to Instagram." },
    ],
    cardsTitle: "Unlock cards for social",
    cardsLead: "Example: Morocco as country #51 — photo, flag, your totals, and a QR to this page.",
    screenshotAlt: "Emigro countries mini app: world map with a visit counter",
    storyAlt: "Example unlock card: Morocco, country number 51",
    wideAlt: "Unlock card preview for link previews",
    also: "Already use the app?",
    alsoLink: "Open the web mini app",
  },
  ru: {
    metaTitle: "Карта посещённых стран в Telegram",
    metaDescription:
      "Бесплатное мини-приложение в Telegram: отмечайте страны, сравнивайте с друзьями и делитесь карточками «новая страна» в Telegram или Инстаграме.",
    h1: "Карта стран, где вы были — бесплатно в Telegram",
    lead:
      "Отмечайте страны на карте, следите за счётчиком и делитесь карточкой при каждой новой — с фото, номером в вашем списке и ссылкой для друзей.",
    cta: "Открыть в Telegram",
    ctaHint: COUNTRIES_BOT_HANDLE,
    stepsTitle: "Три шага",
    steps: [
      { title: "Откройте бота", body: `Запустите ${COUNTRIES_BOT_HANDLE} и откройте мини-приложение из меню или кнопки.` },
      { title: "Отметьте страны", body: "Карта или список: были, жили, хотите, транзит — как вам удобно." },
      { title: "Делитесь карточками", body: "При каждой новой стране — сторис-карточка для Telegram, сохранения или сторис Instagram." },
    ],
    cardsTitle: "Карточки для соцсетей",
    cardsLead: "Пример: Марокко как страна №51 — фото, флаг, ваши итоги и QR на эту страницу.",
    screenshotAlt: "Мини-приложение Emigro: карта мира и счётчик стран",
    storyAlt: "Пример карточки: Марокко, страна №51",
    wideAlt: "Превью карточки для ссылок",
    also: "Уже в приложении?",
    alsoLink: "Открыть веб-версию",
  },
} as const satisfies Record<Lang, Record<string, unknown>>;

export function mapLandingCopy(lang: Lang) {
  return MAP_LANDING_COPY[lang];
}