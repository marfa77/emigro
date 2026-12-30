import { createHash, randomBytes } from "crypto";
import { trackerDb } from "@/lib/countries/db";
import { cardText, isFestive, planYear, type PublicCard } from "@/lib/countries/card";
import { COUNTRY_BY_CODE } from "@/lib/countries/list";
import { isRoundYears } from "@/lib/countries/pace";
import { isCounted, type Marks } from "@/lib/countries/marks";
import { reply, supabaseMarksRepo, trackerUser } from "@/lib/countries/server";
import { publicSiteUrl } from "@/lib/site-url";

export type ShareKind = "map" | "plan";

export type ShareRow = {
  token: string;
  tg_user_id: number;
  first_name: string | null;
  kind: ShareKind;
  plan_year: number | null;
  plan_codes: string[] | null;
  years_left: number | null;
  disabled_at: string | null;
};

export type ShareRepo = {
  marks(userId: number): Promise<Marks>;
  active(userId: number, kind: ShareKind): Promise<ShareRow | null>;
  save(row: ShareRow): Promise<void>;
  byToken(token: string): Promise<ShareRow | null>;
  disable(userId: number, kind: ShareKind): Promise<void>;
};

const TOKEN = /^[A-Za-z0-9_-]{22}$/;
const BOT = "emigro_ebot";

/** 128 random bits. Fits Telegram's start and startapp values. */
export function createShareToken(): string {
  return randomBytes(16).toString("base64url");
}

export async function loadCard(token: string, repo: ShareRepo): Promise<PublicCard | null> {
  if (!TOKEN.test(token)) return null;
  const row = await repo.byToken(token);
  if (!row || row.disabled_at) return null;
  if (row.kind === "plan") {
    const countries = (row.plan_codes ?? []).filter((code) => COUNTRY_BY_CODE.has(code));
    return { kind: "plan", name: row.first_name, year: row.plan_year ?? planYear(), countries };
  }
  const marks = await repo.marks(row.tg_user_id);
  const countries = Object.keys(marks).filter((code) => isCounted(marks[code]));
  return { kind: "map", name: row.first_name, countries, ...(row.years_left ? { yearsLeft: row.years_left } : {}) };
}

/** Changes with the content, so Telegram and browsers don't show an old picture. */
export function cardVersion(card: PublicCard): string {
  return createHash("sha256").update(JSON.stringify([card, card.kind === "plan" && isFestive()])).digest("hex").slice(0, 10);
}

/** EMIGRO_COUNTRIES_APP_NAME is the mini app's short name in BotFather. Until it exists the link opens the bot chat. */
export function shareLinks(token: string): { page: string; bot: string } {
  const app = process.env.EMIGRO_COUNTRIES_APP_NAME?.trim();
  return {
    page: `${publicSiteUrl()}/en/countries/c/${token}`,
    bot: app ? `https://t.me/${BOT}/${app}?startapp=${token}` : `https://t.me/${BOT}?start=c_${token}`,
  };
}

export function cardImage(card: PublicCard, token: string, format: "story" | "wide"): string {
  return `${publicSiteUrl()}/api/og/countries/${token}.jpg?format=${format}&v=${cardVersion(card)}`;
}

async function describe(row: ShareRow, repo: ShareRepo) {
  const card = await loadCard(row.token, repo);
  if (!card) return null;
  return {
    token: row.token,
    url: shareLinks(row.token).page,
    text: cardText(card),
    showName: Boolean(row.first_name),
    showPace: Boolean(row.years_left),
    story: cardImage(card, row.token, "story"),
    wide: cardImage(card, row.token, "wide"),
    ...(card.kind === "plan" ? { codes: card.countries, year: card.year } : {}),
  };
}

export async function handleShare(request: Request, repo: ShareRepo): Promise<Response> {
  const user = trackerUser(request);
  if (!user) return reply(401, { error: "Open the app from Telegram" });
  try {
    if (request.method === "GET") {
      const [map, plan] = await Promise.all([repo.active(user.id, "map"), repo.active(user.id, "plan")]);
      return reply(200, { map: map && (await describe(map, repo)), plan: plan && (await describe(plan, repo)) });
    }

    const body = (await request.json().catch(() => null)) as { kind?: unknown; showName?: unknown; codes?: unknown; yearsLeft?: unknown } | null;
    const kind = body?.kind;
    if (kind !== "map" && kind !== "plan") return reply(400, { error: "Unknown card" });
    if (request.method === "DELETE") {
      await repo.disable(user.id, kind);
      return reply(200, { ok: true });
    }

    // The phone sends a rounded number. An exact one would give the age away, so it is refused.
    const yearsLeft = body?.yearsLeft ?? null;
    if (yearsLeft !== null && (kind !== "map" || !isRoundYears(yearsLeft))) return reply(400, { error: "Unknown pace" });

    let codes: string[] | null = null;
    if (kind === "plan") {
      codes = Array.isArray(body?.codes) ? [...new Set(body.codes as string[])] : [];
      if (!codes.length || codes.some((code) => !COUNTRY_BY_CODE.has(code))) return reply(400, { error: "Pick at least one country" });
    } else if (!Object.values(await repo.marks(user.id)).some(isCounted)) {
      return reply(400, { error: "Mark a country first" });
    }

    const current = await repo.active(user.id, kind);
    const row: ShareRow = {
      token: current?.token ?? createShareToken(),
      tg_user_id: user.id,
      first_name: body?.showName === true ? user.first_name?.trim().slice(0, 40) || null : null,
      kind,
      plan_year: codes ? planYear() : null,
      plan_codes: codes,
      years_left: yearsLeft,
      disabled_at: null,
    };
    await repo.save(row);
    return reply(200, { link: await describe(row, repo) });
  } catch (err) {
    console.warn("[countries] share failed:", err instanceof Error ? err.message : "unknown");
    return reply(503, { error: "Could not reach the database" });
  }
}

const SHARES = "emigro_country_shares";
const COLUMNS = "token,tg_user_id,first_name,kind,plan_year,plan_codes,years_left,disabled_at";

export function supabaseShareRepo(): ShareRepo {
  const one = (result: { data: unknown; error: { message: string } | null }): ShareRow | null => {
    if (result.error) throw new Error(result.error.message);
    return (result.data as ShareRow | null) ?? null;
  };
  return {
    marks: (userId) => supabaseMarksRepo().load(userId),
    async active(userId, kind) {
      const query = trackerDb().from(SHARES).select(COLUMNS).eq("tg_user_id", userId).eq("kind", kind).is("disabled_at", null);
      return one(await query.order("created_at", { ascending: false }).limit(1).maybeSingle());
    },
    async save(row) {
      const { error } = await trackerDb().from(SHARES).upsert(row, { onConflict: "token" });
      if (error) throw new Error(error.message);
    },
    async byToken(token) {
      return one(await trackerDb().from(SHARES).select(COLUMNS).eq("token", token).maybeSingle());
    },
    async disable(userId, kind) {
      const { error } = await trackerDb()
        .from(SHARES)
        .update({ disabled_at: new Date().toISOString() })
        .eq("tg_user_id", userId)
        .eq("kind", kind)
        .is("disabled_at", null);
      if (error) throw new Error(error.message);
    },
  };
}
