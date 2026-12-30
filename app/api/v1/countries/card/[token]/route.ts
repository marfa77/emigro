import { reply } from "@/lib/countries/server";
import { loadCard, supabaseShareRepo } from "@/lib/countries/share";

export const dynamic = "force-dynamic";

/** What the link already shows to anyone who has it. */
export async function GET(_request: Request, { params }: { params: { token: string } }) {
  try {
    const card = await loadCard(params.token, supabaseShareRepo());
    return card ? reply(200, { card }) : reply(404, { error: "This link doesn’t work anymore" });
  } catch {
    return reply(503, { error: "Could not reach the database" });
  }
}
