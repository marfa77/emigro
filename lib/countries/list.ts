export type Region = "Europe" | "Asia" | "Africa" | "Americas" | "Oceania";
export type Country = { code: string; name: string; region: Region };

/**
 * 193 UN members, Vatican City, Palestine, Kosovo (no ISO code, XK by convention) and Taiwan.
 * Names are fixed here, not taken from Intl, so the server and every phone show the same list.
 */
const TABLE: Record<Region, string> = {
  Europe:
    "AL Albania|AD Andorra|AT Austria|BY Belarus|BE Belgium|BA Bosnia and Herzegovina|BG Bulgaria|HR Croatia|CY Cyprus|CZ Czechia|DK Denmark|EE Estonia|FI Finland|FR France|DE Germany|GR Greece|HU Hungary|IS Iceland|IE Ireland|IT Italy|XK Kosovo|LV Latvia|LI Liechtenstein|LT Lithuania|LU Luxembourg|MT Malta|MD Moldova|MC Monaco|ME Montenegro|NL Netherlands|MK North Macedonia|NO Norway|PL Poland|PT Portugal|RO Romania|RU Russia|SM San Marino|RS Serbia|SK Slovakia|SI Slovenia|ES Spain|SE Sweden|CH Switzerland|UA Ukraine|GB United Kingdom|VA Vatican City",
  Asia:
    "AF Afghanistan|AM Armenia|AZ Azerbaijan|BH Bahrain|BD Bangladesh|BT Bhutan|BN Brunei|KH Cambodia|CN China|GE Georgia|IN India|ID Indonesia|IR Iran|IQ Iraq|IL Israel|JP Japan|JO Jordan|KZ Kazakhstan|KW Kuwait|KG Kyrgyzstan|LA Laos|LB Lebanon|MY Malaysia|MV Maldives|MN Mongolia|MM Myanmar|NP Nepal|KP North Korea|OM Oman|PK Pakistan|PS Palestine|PH Philippines|QA Qatar|SA Saudi Arabia|SG Singapore|KR South Korea|LK Sri Lanka|SY Syria|TW Taiwan|TJ Tajikistan|TH Thailand|TL Timor-Leste|TR Turkey|TM Turkmenistan|AE United Arab Emirates|UZ Uzbekistan|VN Vietnam|YE Yemen",
  Africa:
    "DZ Algeria|AO Angola|BJ Benin|BW Botswana|BF Burkina Faso|BI Burundi|CM Cameroon|CV Cape Verde|CF Central African Republic|TD Chad|KM Comoros|CG Congo|CD Congo, Democratic Republic|CI Côte d’Ivoire|DJ Djibouti|EG Egypt|GQ Equatorial Guinea|ER Eritrea|SZ Eswatini|ET Ethiopia|GA Gabon|GM Gambia|GH Ghana|GN Guinea|GW Guinea-Bissau|KE Kenya|LS Lesotho|LR Liberia|LY Libya|MG Madagascar|MW Malawi|ML Mali|MR Mauritania|MU Mauritius|MA Morocco|MZ Mozambique|NA Namibia|NE Niger|NG Nigeria|RW Rwanda|ST São Tomé and Príncipe|SN Senegal|SC Seychelles|SL Sierra Leone|SO Somalia|ZA South Africa|SS South Sudan|SD Sudan|TZ Tanzania|TG Togo|TN Tunisia|UG Uganda|ZM Zambia|ZW Zimbabwe",
  Americas:
    "AG Antigua and Barbuda|AR Argentina|BS Bahamas|BB Barbados|BZ Belize|BO Bolivia|BR Brazil|CA Canada|CL Chile|CO Colombia|CR Costa Rica|CU Cuba|DM Dominica|DO Dominican Republic|EC Ecuador|SV El Salvador|GD Grenada|GT Guatemala|GY Guyana|HT Haiti|HN Honduras|JM Jamaica|MX Mexico|NI Nicaragua|PA Panama|PY Paraguay|PE Peru|KN Saint Kitts and Nevis|LC Saint Lucia|VC Saint Vincent and the Grenadines|SR Suriname|TT Trinidad and Tobago|US United States|UY Uruguay|VE Venezuela",
  Oceania:
    "AU Australia|FJ Fiji|KI Kiribati|MH Marshall Islands|FM Micronesia|NR Nauru|NZ New Zealand|PW Palau|PG Papua New Guinea|WS Samoa|SB Solomon Islands|TO Tonga|TV Tuvalu|VU Vanuatu",
};

export const REGIONS = Object.keys(TABLE) as Region[];

export const COUNTRIES: readonly Country[] = REGIONS.flatMap((region) =>
  TABLE[region].split("|").map((row) => ({ code: row.slice(0, 2), name: row.slice(3), region }))
).sort((a, b) => a.name.localeCompare(b.name, "en"));

export const COUNTRY_BY_CODE: ReadonlyMap<string, Country> = new Map(COUNTRIES.map((c) => [c.code, c]));

const plain = (text: string) =>
  text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/’/g, "'")
    .toLowerCase()
    .trim();

/** Ignores case and accents: «cote» finds Côte d’Ivoire. */
export function searchCountries(query: string, region?: Region): Country[] {
  const q = plain(query);
  return COUNTRIES.filter((c) => (!region || c.region === region) && plain(c.name).includes(q));
}
