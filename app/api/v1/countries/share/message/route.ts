import { supabaseShareRepo } from "@/lib/countries/share";
import { handleShareMessage } from "@/lib/countries/share-message";

export const dynamic = "force-dynamic";

export const POST = (request: Request) => handleShareMessage(request, supabaseShareRepo());
