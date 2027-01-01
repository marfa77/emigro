import { createHash, randomBytes } from "crypto";
import { trackerDb } from "@/lib/countries/db";
import { cardText, isShareKind, isToken, planYear, recapYear, type PublicCard, type ShareKind } from "@/lib/countries/card";
import { isLang, type Lang } from "@/lib/countries/copy";
import { COUNTRY_BY_CODE } from "@/lib/countries/list";
import { isRoundYears } from "@/lib/countries/pace";
import { isCounted, type Marks } from "@/lib/countries/marks";
import { reply, supabaseMarksRepo, trackerUser } from "@/lib/countries/server";
import { publicSiteUrl } from "@/lib/site-url";

export type ShareRow = {
  token: string;
  tg_user_id: number;
  first_name: string | null;
  kind: ShareKind;
  plan_year: number | null;
  plan_codes: string[] | null;
  years_left: number | null;
  show_lived: boolean;
  disabled_at: string | null;
};

export type ShareRepo = {
  marks(userId: number): Promise<Marks>;
  active(userId: number, kind: ShareKind): Promise<ShareRow | null>;
  save(row: ShareRow): Promise<void>;
  byToken(token: string): Promise<ShareRow | null>;
  disable(userId: number, kind: ShareKind): Promise<void>;
};

const BOT = "emigro_ebot";

/** 128 random bits. Fits Telegram's start and startapp values. */
export function createShareToken(kind: ShareKind = "map"): string {
  return (kind === "year" ? "y_" : "") + randomBytes(16).toString("base64url");
}

export async function loadCard(token: string, repo: ShareRepo): Promise<PublicCard | null> {
  if (!isToken(token)) return null;
  const row = await repo.byToken(token);
  if (!row || row.disabled_at) return null;
  if (row.kind !== "map") {
    const countries = (row.plan_codes ?? []).filter((code) => COUNTRY_BY_CODE.has(code));
    return { kind: row.kind, name: row.first_name, year: row.plan_year ?? planYear(), countries };
  }
  const marks = await repo.marks(row.tg_user_id);
  const countries = Object.keys(marks).filter((code) => isCounted(marks[code]));
  const lived = row.show_lived ? countries.filter((code) => marks[code] === "lived") : [];
  return { kind: "map", name: row.first_name, countries, ...(lived.length ? { lived } : {}), ...(row.years_left ? { yearsLeft: row.years_left } : {}) };
}

/** Changes with the content, so Telegram and browsers don't show an old picture. */
export function cardVersion(card: PublicCard): string {
  return createHash("sha256").update(JSON.stringify([card])).digest("hex").slice(0, 10);
}

/** EMIGRO_COUNTRIES_APP_NAME is the mini app's short name in BotFather. Until it exists the link opens the bot chat. */
export function shareLinks(token: string, lang: Lang): { page: string; bot: string } {
  const app = process.env.EMIGRO_COUNTRIES_APP_NAME?.trim();
  return {
    page: `${publicSiteUrl()}/${lang}/countries/c/${token}`,
    bot: app ? `https://t.me/${BOT}/${app}?startapp=${token}` : `https://t.me/${BOT}?start=${lang === "en" ? "ce" : "c"}_${token}`,
  };
}

export function cardImage(card: PublicCard, token: string, format: "story" | "wide", lang: Lang): string {
  return `${publicSiteUrl()}/api/og/countries/${token}.jpg?format=${format}&lang=${lang}&v=${cardVersion(card)}`;
}

async function describe(row: ShareRow, repo: ShareRepo, lang: Lang) {
  const card = await loadCard(row.token, repo);
  if (!card) return null;
  return {
    token: row.token,
    url: shareLinks(row.token, lang).page,
    text: cardText(card, lang),
    showName: Boolean(row.first_name),
    showPace: Boolean(row.years_left),
    showLived: row.show_lived,
    story: cardImage(card, row.token, "story", lang),
    wide: cardImage(card, row.token, "wide", lang),
    ...(card.kind !== "map" ? { codes: card.countries, year: card.year } : {}),
  };
}

/** The card speaks the language its author uses the app in. */
export function requestLang(request: Request): Lang {
  const lang = new URL(request.url).searchParams.get("lang");
  return isLang(lang) ? lang : "ru";
}

export async function handleShare(request: Request, repo: ShareRepo): Promise<Response> {
  const user = trackerUser(request);
  if (!user) return reply(401, { error: "Open the app from Telegram" });
  const lang = requestLang(request);
  try {
    if (request.method === "GET") {
      const [map, year, plan] = await Promise.all(
        (["map", "year", "plan"] as const).map(async (kind) => {
          const row = await repo.active(user.id, kind);
          return row && describe(row, repo, lang);
        })
      );
      return reply(200, { map, year, plan });
    }

    const body = (await request.json().catch(() => null)) as { kind?: unknown; showName?: unknown; codes?: unknown; yearsLeft?: unknown; showLived?: unknown } | null;
    const kind = body?.kind;
    if (!isShareKind(kind)) return reply(400, { error: "Unknown card" });
    if ((kind === "year" || kind === "plan") && request.method === "POST")
      return reply(400, { error: "This card type is no longer available" });
    if (request.method === "DELETE") {
      await repo.disable(user.id, kind);
      return reply(200, { ok: true });
    }

    // The phone sends a rounded number. An exact one would give the age away, so it is refused.
    const yearsLeft = body?.yearsLeft ?? null;
    if (yearsLeft !== null && (kind !== "map" || !isRoundYears(yearsLeft))) return reply(400, { error: "Unknown pace" });

    let codes: string[] | null = null;
    if (kind !== "map") {
      codes = Array.isArray(body?.codes) ? [...new Set(body.codes as string[])] : [];
      if (!codes.length || codes.some((code) => !COUNTRY_BY_CODE.has(code))) return reply(400, { error: "Pick at least one country" });
    } else if (!Object.values(await repo.marks(user.id)).some(isCounted)) {
      return reply(400, { error: "Mark a country first" });
    }

    const current = await repo.active(user.id, kind);
    const row: ShareRow = {
      token: current?.token ?? createShareToken(kind),
      tg_user_id: user.id,
      first_name: body?.showName === true ? user.first_name?.trim().slice(0, 40) || null : null,
      kind,
      plan_year: kind === "map" ? null : kind === "year" ? recapYear() : planYear(),
      plan_codes: codes,
      years_left: yearsLeft,
      show_lived: kind === "map" && body?.showLived === true,
      disabled_at: null,
    };
    await repo.save(row);
    return reply(200, { link: await describe(row, repo, lang) });
  } catch (err) {
    console.warn("[countries] share failed:", err instanceof Error ? err.message : "unknown");
    return reply(503, { error: "Could not reach the database" });
  }
}

const SHARES = "emigro_country_shares";
/** «y_» and any 22 characters: only links to a year are this long. */
const YEAR_TOKEN = `y\\_${"_".repeat(22)}`;
const COLUMNS = "token,tg_user_id,first_name,kind,plan_year,plan_codes,years_left,show_lived,disabled_at";

export function supabaseShareRepo(): ShareRepo {
  const one = (result: { data: unknown; error: { message: string } | null }): ShareRow | null => {
    if (result.error) throw new Error(result.error.message);
    const row = (result.data as ShareRow | null) ?? null;
    return row && { ...row, kind: row.token.length > 22 ? "year" : row.kind };
  };
  // A year is stored as a plan, its token tells them apart.
  const stored = (kind: ShareKind) => (kind === "map" ? "map" : "plan");
  const yearly = (kind: ShareKind) => (kind === "year" ? "like" : "not.like");
  const mine = (userId: number, kind: ShareKind) => ({ tg_user_id: userId, kind: stored(kind) });
  return {
    marks: (userId) => supabaseMarksRepo().load(userId),
    async active(userId, kind) {
      const found = trackerDb().from(SHARES).select(COLUMNS).match(mine(userId, kind)).filter("token", yearly(kind), YEAR_TOKEN);
      return one(await found.is("disabled_at", null).order("created_at", { ascending: false }).limit(1).maybeSingle());
    },
    async save(row) {
      const { error } = await trackerDb().from(SHARES).upsert({ ...row, kind: stored(row.kind) }, { onConflict: "token" });
      if (error) throw new Error(error.message);
    },
    async byToken(token) {
      return one(await trackerDb().from(SHARES).select(COLUMNS).eq("token", token).maybeSingle());
    },
    async disable(userId, kind) {
      const off = trackerDb().from(SHARES).update({ disabled_at: new Date().toISOString() }).match(mine(userId, kind));
      const { error } = await off.filter("token", yearly(kind), YEAR_TOKEN).is("disabled_at", null);
      if (error) throw new Error(error.message);
    },
  };
}
