import { countryMarkShareText } from "@/lib/countries/country-mark-copy";
import { countryMarkImageUrl } from "@/lib/countries/country-mark-url";
import type { CountryMarkStats } from "@/lib/countries/country-mark-types";
import { countriesMapLandingUrl } from "@/lib/countries/map-landing";
import { COUNTRY_BY_CODE } from "@/lib/countries/list";
import { COPIES } from "@/lib/countries/copy";
import { reply, trackerUser } from "@/lib/countries/server";
import { requestLang } from "@/lib/countries/share";
import { publicSiteUrl } from "@/lib/site-url";
import { ebotCall, ebotToken } from "@/lib/telegram/ebot";

export function preparedCountryMark(code: string, lang: "ru" | "en", stats: CountryMarkStats) {
  const copy = COPIES[lang];
  const photo = countryMarkImageUrl(code, lang, "wide", stats);
  const app = `${publicSiteUrl()}/${lang}/countries`;
  const landing = countriesMapLandingUrl(lang, { source: "country_card", medium: "telegram", campaign: "unlock" });
  return {
    type: "photo" as const,
    id: `m_${code}_${stats.ordinal}`,
    photo_url: photo,
    thumbnail_url: photo,
    photo_width: 1200,
    photo_height: 630,
    caption: countryMarkShareText(code, lang, stats),
    reply_markup: {
      inline_keyboard: [
        [{ text: copy.openTelegram, web_app: { url: app } }],
        [{ text: copy.withoutTelegram, url: landing }],
      ],
    },
  };
}

function parseStats(body: { ordinal?: unknown; total?: unknown; continents?: unknown }): CountryMarkStats | null {
  const ordinal = Number(body.ordinal);
  const total = Number(body.total ?? body.ordinal);
  const continents = Number(body.continents);
  if (!Number.isFinite(ordinal) || ordinal < 1 || ordinal > 197) return null;
  if (!Number.isFinite(total) || total < ordinal) return null;
  if (!Number.isFinite(continents) || continents < 1 || continents > 5) return null;
  return { ordinal, total, continents };
}

export async function handleCountryMarkMessage(request: Request): Promise<Response> {
  const user = trackerUser(request);
  if (!user) return reply(401, { error: "Open the app from Telegram" });
  const body = (await request.json().catch(() => null)) as {
    code?: unknown;
    ordinal?: unknown;
    total?: unknown;
    continents?: unknown;
  } | null;
  const code = typeof body?.code === "string" ? body.code.toUpperCase() : "";
  const stats = body ? parseStats(body) : null;
  if (!COUNTRY_BY_CODE.has(code)) return reply(400, { error: "Unknown country" });
  if (!stats) return reply(400, { error: "Missing list position" });
  const botToken = user.botToken ?? ebotToken();
  if (!botToken) return reply(503, { error: "Bot is not configured" });
  const lang = requestLang(request);
  try {
    const prepared = await ebotCall<{ id?: string }>(
      "savePreparedInlineMessage",
      {
        user_id: user.id,
        result: preparedCountryMark(code, lang, stats),
        allow_user_chats: true,
        allow_group_chats: true,
        allow_channel_chats: true,
      },
      botToken
    );
    return prepared.result?.id ? reply(200, { id: prepared.result.id }) : reply(502, { error: "Telegram did not prepare the message" });
  } catch {
    console.warn("[countries] country mark prepare failed");
    return reply(503, { error: "Could not prepare the message" });
  }
}