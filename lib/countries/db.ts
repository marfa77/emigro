import { createClient } from "@supabase/supabase-js";

/**
 * Service-role client that skips Next's data cache. The shared admin client goes through it,
 * and then a link that was turned off keeps opening from the cached answer.
 */
export function trackerDb() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/, "");
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!url || !key) throw new Error("Supabase service role env missing");
  return createClient(url, key, {
    auth: { autoRefreshToken: false, persistSession: false },
    global: { fetch: (input, init) => fetch(input, { ...init, cache: "no-store" }) },
  });
}
