import { handleCountryMarkMessage } from "@/lib/countries/mark-message";

export const dynamic = "force-dynamic";

export const POST = (request: Request) => handleCountryMarkMessage(request);