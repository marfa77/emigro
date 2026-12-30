import { handleMarks, supabaseMarksRepo } from "@/lib/countries/server";

export const dynamic = "force-dynamic";

const handler = (request: Request) => handleMarks(request, supabaseMarksRepo());

export { handler as GET, handler as POST, handler as DELETE };
