import { waitUntil } from "@vercel/functions";
import { tellOwner } from "@/lib/countries/new-user";
import { handleMarks, supabaseMarksRepo } from "@/lib/countries/server";

export const dynamic = "force-dynamic";

const handler = (request: Request) => handleMarks(request, supabaseMarksRepo(), (user) => waitUntil(tellOwner(user)));

export { handler as GET, handler as POST, handler as DELETE };
