import { trackerDb } from "@/lib/countries/db";
import { parseMarks, type Marks } from "@/lib/countries/marks";
import type { NewUser } from "@/lib/countries/new-user";
import { parseChanges, type Changes } from "@/lib/countries/sync";
import { readBotEntry } from "@/lib/telegram/site-session";
import { diagnoseWebAppAuth, openWebAppSession, peekInitDataUserId } from "@/lib/telegram/webapp-auth";

export type MarksRepo = {
  load(userId: number): Promise<Marks>;
  apply(userId: number, changes: Changes): Promise<void>;
  /** Adds marks for countries the account does not have yet. */
  merge(userId: number, marks: Marks): Promise<void>;
  /** Everything the tracker knows about the person. */
  wipe(userId: number): Promise<void>;
};

/** Valid initData wins; if initData is missing or fails validation, use signed bot-entry. */
export function trackerUser(request: Request): { id: number; first_name?: string; username?: string; botToken?: string } | null {
  const initRaw = request.headers.get("x-telegram-init-data");
  const session = openWebAppSession(initRaw);
  if (session) {
    if (session.botId && !session.token) {
      console.warn(
        "[countries] auth ok without matching bot token env",
        JSON.stringify({ botId: session.botId, userId: session.user.id })
      );
    }
    return {
      id: session.user.id,
      first_name: session.user.first_name,
      username: session.user.username,
      botToken: session.token || undefined,
    };
  }
  const entry = readBotEntry(request.headers.get("x-emigro-bot-entry"));
  if (entry) return { id: entry.id, first_name: entry.first_name, username: entry.username };
  logTrackerAuthFailure(initRaw, request.headers.get("x-emigro-bot-entry"));
  return null;
}

function logTrackerAuthFailure(initRaw: string | null, entryRaw: string | null): void {
  const diag = diagnoseWebAppAuth(initRaw);
  const entry = readBotEntry(entryRaw);
  console.warn(
    "[countries] auth failed",
    JSON.stringify({
      init: diag,
      signatureBotIds: diag.signatureAttempts,
      matchedBotId: diag.matchedBotId,
      hasBotEntry: Boolean(entryRaw?.trim()),
      botEntryOk: Boolean(entry),
      botEntryUserId: entry?.id ?? null,
      initPeekUserId: peekInitDataUserId(initRaw?.trim() ?? ""),
    })
  );
}

export const reply = (status: number, body: Record<string, unknown>) => Response.json(body, { status, headers: { "cache-control": "private, no-store" } });

/** onNew hears about a person whose map just got its first mark. */
export async function handleMarks(request: Request, repo: MarksRepo, onNew?: (user: NewUser) => void): Promise<Response> {
  const user = trackerUser(request);
  if (!user) return reply(401, { error: "Open the app from Telegram" });

  const userId = user.id;
  let changes: Changes = {};
  let merge: Marks = {};
  if (request.method === "POST") {
    const body = (await request.json().catch(() => null)) as { changes?: unknown; merge?: unknown } | null;
    const parsedChanges = parseChanges(body?.changes);
    const parsedMerge = body?.merge === undefined ? {} : parseChanges(body.merge);
    if (!parsedChanges || !parsedMerge || Object.values(parsedMerge).includes(null)) return reply(400, { error: "Unknown country or status" });
    changes = parsedChanges;
    merge = parsedMerge as Marks;
  }

  try {
    if (request.method === "DELETE") {
      await repo.wipe(userId);
      return reply(200, { marks: {} });
    }
    const wasEmpty = Boolean(onNew) && request.method === "POST" && !Object.keys(await repo.load(userId)).length;
    if (Object.keys(merge).length) await repo.merge(userId, merge);
    if (Object.keys(changes).length) await repo.apply(userId, changes);
    const marks = await repo.load(userId);
    if (wasEmpty && Object.keys(marks).length) onNew?.({ id: userId, first_name: user.first_name, username: user.username });
    return reply(200, { marks });
  } catch (err) {
    console.warn("[countries] marks failed:", err instanceof Error ? err.message : "unknown");
    return reply(503, { error: "Could not reach the database" });
  }
}

const MARKS = "emigro_country_marks";

function check(result: { error: { message: string } | null }): void {
  if (result.error) throw new Error(result.error.message);
}

export function supabaseMarksRepo(): MarksRepo {
  const rows = (userId: number, marks: Marks) =>
    Object.entries(marks).map(([code, status]) => ({ tg_user_id: userId, code, status, updated_at: new Date().toISOString() }));

  return {
    async load(userId) {
      const { data, error } = await trackerDb().from(MARKS).select("code,status").eq("tg_user_id", userId);
      if (error) throw new Error(error.message);
      return parseMarks(Object.fromEntries((data ?? []).map((row) => [row.code, row.status])));
    },
    async apply(userId, changes) {
      const db = trackerDb();
      const upserts = Object.fromEntries(Object.entries(changes).filter(([, status]) => status)) as Marks;
      const removed = Object.keys(changes).filter((code) => !changes[code]);
      if (Object.keys(upserts).length) check(await db.from(MARKS).upsert(rows(userId, upserts), { onConflict: "tg_user_id,code" }));
      if (removed.length) check(await db.from(MARKS).delete().eq("tg_user_id", userId).in("code", removed));
    },
    async merge(userId, marks) {
      check(await trackerDb().from(MARKS).upsert(rows(userId, marks), { onConflict: "tg_user_id,code", ignoreDuplicates: true }));
    },
    async wipe(userId) {
      const db = trackerDb();
      check(await db.from("emigro_country_compares").delete().eq("friend_tg_user_id", userId));
      // Comparisons made through the person's links go with the links.
      check(await db.from("emigro_country_shares").delete().eq("tg_user_id", userId));
      check(await db.from(MARKS).delete().eq("tg_user_id", userId));
    },
  };
}
