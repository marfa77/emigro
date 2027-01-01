import { COUNTRY_BY_CODE, COUNTRIES, type Country } from "@/lib/countries/list";

/** Non-European ISO2 codes that still need real photos on the mark card (tourism / relocation). */
export const EXTRA_POPULAR_ISO2 = new Set([
  "AE",
  "AM",
  "AR",
  "AU",
  "BR",
  "CA",
  "CL",
  "CN",
  "CO",
  "CR",
  "DO",
  "EG",
  "GE",
  "ID",
  "IL",
  "IN",
  "JP",
  "KE",
  "KR",
  "KZ",
  "LK",
  "MA",
  "MU",
  "MV",
  "MX",
  "MY",
  "NZ",
  "PE",
  "PH",
  "SC",
  "SG",
  "TH",
  "TN",
  "TR",
  "US",
  "VN",
  "ZA",
]);

export function isPopularCountry(code: string): boolean {
  const c = COUNTRY_BY_CODE.get(code.toUpperCase());
  if (!c) return false;
  return c.region === "Europe" || EXTRA_POPULAR_ISO2.has(c.code);
}

export function popularCountries(): Country[] {
  return COUNTRIES.filter((c) => isPopularCountry(c.code));
}

export function popularCountryCodes(): string[] {
  return popularCountries().map((c) => c.code);
}