import { handleShare, supabaseShareRepo } from "@/lib/countries/share";

export const dynamic = "force-dynamic";

const handler = (request: Request) => handleShare(request, supabaseShareRepo());

export { handler as GET, handler as POST, handler as DELETE };
