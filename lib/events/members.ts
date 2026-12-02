import { createAdminClient } from "@/lib/admin/supabase";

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

/** Remember a Telegram sign-in. Best effort: a failure never blocks login. */
export async function rememberSiteUser(user: { id: number; first_name?: string; username?: string; photo_url?: string }): Promise<void> {
  try {
    await createAdminClient()
      .from("site_users")
      .upsert(
        { tg_user_id: user.id, first_name: user.first_name ?? null, username: user.username ?? null, photo_url: user.photo_url ?? null, last_seen_at: new Date().toISOString() },
        { onConflict: "tg_user_id" }
      );
  } catch (err) {
    console.warn("[auth] remember user failed:", err instanceof Error ? err.message : err);
  }
}
