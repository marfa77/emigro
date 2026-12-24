import { createAdminClient } from "@/lib/admin/supabase";
import { portugalCalendarUrl } from "@/lib/satellite/paths";
import { sendOwnerTelegramDm } from "@/lib/telegram";

export type CalendarMember = { name: string; username: string | null; photo: string | null };

/** People who signed in with Telegram. Photos first, then the newest. */
export async function listCalendarMembers(limit = 20): Promise<{ count: number; people: CalendarMember[] }> {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() || !process.env.SUPABASE_SERVICE_ROLE_KEY?.trim()) return { count: 0, people: [] };
  try {
    const db = createAdminClient();
    const { data, count, error } = await db
      .from("site_users")
      .select("first_name,username,photo_url", { count: "exact" })
      .order("photo_url", { ascending: true, nullsFirst: false })
      .order("created_at", { ascending: false })
      .limit(limit);
    if (error) throw new Error(error.message);
    return {
      count: count ?? 0,
      people: (data ?? []).map((row) => ({ name: row.first_name || row.username || "Участник", username: row.username, photo: row.photo_url })),
    };
  } catch (err) {
    console.warn("[calendar] members failed:", err instanceof Error ? err.message : err);
    return { count: 0, people: [] };
  }
}

type SignIn = { id: number; first_name?: string; username?: string; photo_url?: string };

export function newMemberText(user: SignIn, count: number | null, eventSlug?: string | null): string {
  return [
    `👤 Новый человек в календаре Порту: ${user.first_name || user.username || "без имени"}`,
    user.username ? `https://t.me/${user.username}` : "Имя пользователя в Telegram не указано",
    eventSlug ? `Вошёл на странице: ${portugalCalendarUrl(eventSlug)}` : null,
    count ? `Всего в календаре: ${count}` : null,
  ]
    .filter(Boolean)
    .join("\n");
}

/**
 * Remember a Telegram sign-in and tell the owner about a first one. Best effort: a failure
 * never blocks login. The insert skips known people, so parallel requests notify once.
 */
export async function rememberSiteUser(user: SignIn, eventSlug?: string | null): Promise<void> {
  try {
    const db = createAdminClient();
    const seen = new Date().toISOString();
    const profile = { first_name: user.first_name ?? null, username: user.username ?? null, photo_url: user.photo_url ?? null, last_seen_at: seen };
    const { data: added, error } = await db
      .from("site_users")
      .upsert({ tg_user_id: user.id, ...profile }, { onConflict: "tg_user_id", ignoreDuplicates: true })
      .select("tg_user_id");
    if (error) throw new Error(error.message);
    if (!added?.length) {
      await db.from("site_users").update(profile).eq("tg_user_id", user.id);
      return;
    }
    if (String(user.id) === process.env.TELEGRAM_PRIVATE_CHAT_ID?.trim()) return;
    const { count } = await db.from("site_users").select("tg_user_id", { count: "exact", head: true });
    const sent = await sendOwnerTelegramDm(newMemberText(user, count, eventSlug));
    if (!sent.success) console.warn("[calendar] new member DM failed:", sent.error);
  } catch (err) {
    console.warn("[auth] remember user failed:", err instanceof Error ? err.message : err);
  }
}
