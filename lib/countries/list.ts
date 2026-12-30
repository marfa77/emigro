import type { Lang } from "@/lib/countries/copy";

export type Region = "Europe" | "Asia" | "Africa" | "Americas" | "Oceania";
export type Country = { code: string; name: string; ru: string; region: Region };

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

const RUSSIAN = new Map(
  "AL Албания|AD Андорра|AT Австрия|BY Беларусь|BE Бельгия|BA Босния и Герцеговина|BG Болгария|HR Хорватия|CY Кипр|CZ Чехия|DK Дания|EE Эстония|FI Финляндия|FR Франция|DE Германия|GR Греция|HU Венгрия|IS Исландия|IE Ирландия|IT Италия|XK Косово|LV Латвия|LI Лихтенштейн|LT Литва|LU Люксембург|MT Мальта|MD Молдова|MC Монако|ME Черногория|NL Нидерланды|MK Северная Македония|NO Норвегия|PL Польша|PT Португалия|RO Румыния|RU Россия|SM Сан-Марино|RS Сербия|SK Словакия|SI Словения|ES Испания|SE Швеция|CH Швейцария|UA Украина|GB Великобритания|VA Ватикан|AF Афганистан|AM Армения|AZ Азербайджан|BH Бахрейн|BD Бангладеш|BT Бутан|BN Бруней|KH Камбоджа|CN Китай|GE Грузия|IN Индия|ID Индонезия|IR Иран|IQ Ирак|IL Израиль|JP Япония|JO Иордания|KZ Казахстан|KW Кувейт|KG Кыргызстан|LA Лаос|LB Ливан|MY Малайзия|MV Мальдивы|MN Монголия|MM Мьянма|NP Непал|KP Северная Корея|OM Оман|PK Пакистан|PS Палестина|PH Филиппины|QA Катар|SA Саудовская Аравия|SG Сингапур|KR Южная Корея|LK Шри-Ланка|SY Сирия|TW Тайвань|TJ Таджикистан|TH Таиланд|TL Восточный Тимор|TR Турция|TM Туркменистан|AE ОАЭ|UZ Узбекистан|VN Вьетнам|YE Йемен|DZ Алжир|AO Ангола|BJ Бенин|BW Ботсвана|BF Буркина-Фасо|BI Бурунди|CM Камерун|CV Кабо-Верде|CF ЦАР|TD Чад|KM Коморы|CG Конго|CD ДР Конго|CI Кот-д’Ивуар|DJ Джибути|EG Египет|GQ Экваториальная Гвинея|ER Эритрея|SZ Эсватини|ET Эфиопия|GA Габон|GM Гамбия|GH Гана|GN Гвинея|GW Гвинея-Бисау|KE Кения|LS Лесото|LR Либерия|LY Ливия|MG Мадагаскар|MW Малави|ML Мали|MR Мавритания|MU Маврикий|MA Марокко|MZ Мозамбик|NA Намибия|NE Нигер|NG Нигерия|RW Руанда|ST Сан-Томе и Принсипи|SN Сенегал|SC Сейшелы|SL Сьерра-Леоне|SO Сомали|ZA ЮАР|SS Южный Судан|SD Судан|TZ Танзания|TG Того|TN Тунис|UG Уганда|ZM Замбия|ZW Зимбабве|AG Антигуа и Барбуда|AR Аргентина|BS Багамы|BB Барбадос|BZ Белиз|BO Боливия|BR Бразилия|CA Канада|CL Чили|CO Колумбия|CR Коста-Рика|CU Куба|DM Доминика|DO Доминикана|EC Эквадор|SV Сальвадор|GD Гренада|GT Гватемала|GY Гайана|HT Гаити|HN Гондурас|JM Ямайка|MX Мексика|NI Никарагуа|PA Панама|PY Парагвай|PE Перу|KN Сент-Китс и Невис|LC Сент-Люсия|VC Сент-Винсент и Гренадины|SR Суринам|TT Тринидад и Тобаго|US США|UY Уругвай|VE Венесуэла|AU Австралия|FJ Фиджи|KI Кирибати|MH Маршалловы Острова|FM Микронезия|NR Науру|NZ Новая Зеландия|PW Палау|PG Папуа Новая Гвинея|WS Самоа|SB Соломоновы Острова|TO Тонга|TV Тувалу|VU Вануату"
    .split("|")
    .map((row) => [row.slice(0, 2), row.slice(3)])
);

export const REGIONS = Object.keys(TABLE) as Region[];

export const COUNTRIES: readonly Country[] = REGIONS.flatMap((region) =>
  TABLE[region].split("|").map((row) => ({ code: row.slice(0, 2), name: row.slice(3), ru: RUSSIAN.get(row.slice(0, 2))!, region }))
).sort((a, b) => a.name.localeCompare(b.name, "en"));

export const COUNTRY_BY_CODE: ReadonlyMap<string, Country> = new Map(COUNTRIES.map((c) => [c.code, c]));

const BY_NAME: Record<Lang, readonly Country[]> = { en: COUNTRIES, ru: [...COUNTRIES].sort((a, b) => a.ru.localeCompare(b.ru, "ru")) };

export function countryName(code: string, lang: Lang): string {
  const country = COUNTRY_BY_CODE.get(code);
  return (lang === "ru" ? country?.ru : country?.name) ?? code;
}

/** The two letters of the code become the flag. Windows has no flags and shows the letters. */
export const countryFlag = (code: string) => String.fromCodePoint(...[...code].map((c) => 0x1f1a5 + c.charCodeAt(0)));

/** What people also type. */
const ALIASES: Record<string, string> = {
  US: "usa america америка соединенные штаты",
  GB: "uk england scotland англия британия шотландия",
  AE: "uae dubai эмираты дубай",
  NL: "holland голландия",
  KG: "киргизия",
  BY: "белоруссия",
  MM: "burma бирма",
  CZ: "czech republic",
  MD: "молдавия",
  ZA: "южная африка",
  CF: "центрально-африканская республика",
  CD: "заир киншаса",
  DO: "доминиканская республика",
  SC: "сейшельские острова",
  TL: "east timor",
  TR: "turkiye",
};

const plain = (text: string) =>
  text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/’/g, "'")
    .toLowerCase()
    .trim();

/** Ignores case and accents: «cote» finds Côte d’Ivoire. Names work in both languages. */
export function searchCountries(query: string, region?: Region, lang: Lang = "en"): Country[] {
  const q = plain(query);
  return BY_NAME[lang].filter((c) => (!region || c.region === region) && [c.name, c.ru, ALIASES[c.code] ?? ""].some((name) => plain(name).includes(q)));
}
