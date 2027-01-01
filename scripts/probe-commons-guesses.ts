import { COUNTRY_BY_CODE } from "../lib/countries/list";

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

const GUESSES: Record<string, string[]> = {
  AL: ["Berat Albania.jpg", "Gjirokastra Albania.jpg", "Kruje Castle Albania.jpg"],
  AR: ["Perito Moreno Glacier.jpg", "Buenos Aires Obelisco.jpg", "Iglesia de La Recoleta Buenos Aires.jpg"],
  AU: ["Sydney Opera House and Harbour Bridge.jpg", "Sydney Opera House at night.jpg", "Twelve Apostles Victoria.jpg"],
  BA: ["Stari Most Mostar.jpg", "Old bridge in Mostar.jpg", "Mostar Old Bridge.jpg"],
  BE: ["Grand Place Brussels.jpg", "Brussels Grand Place.jpg", "Atomium Brussels.jpg"],
  BY: ["Mir Castle Belarus.jpg", "Nesvizh Castle Belarus.jpg", "Mir Castle Complex.jpg"],
  CN: ["Great Wall of China at Jinshanling.jpg", "GreatWall China.jpg", "The Great Wall of China at Badaling.jpg", "Jinshanling Great Wall.jpg"],
  CO: ["Cartagena Colombia Walled City.jpg", "Cocora Valley Colombia.jpg", "Cartagena de Indias Colombia.jpg"],
  CR: ["Arenal Volcano Costa Rica.jpg", "Manuel Antonio National Park Costa Rica.jpg", "Arenal Volcano.jpg"],
  DO: ["Punta Cana Beach Dominican Republic.jpg", "Colonial Zone Santo Domingo.jpg", "Santo Domingo Colonial City.jpg"],
  IE: ["Cliffs of Moher.jpg", "Cliffs of Moher Ireland.jpg"],
  IL: ["Western Wall Jerusalem.jpg", "Jerusalem Western Wall.jpg"],
  IN: ["Taj Mahal.jpg", "Taj Mahal, Agra, India.jpg"],
  IS: ["Gullfoss Iceland.jpg", "Gullfoss waterfall Iceland.jpg"],
  JP: ["Chureito Pagoda and Mount Fuji.jpg", "Mount Fuji from Chureito Pagoda.jpg", "Fuji Japan.jpg"],
  KE: ["Masai Mara Kenya.jpg", "Amboseli Kenya Elephants.jpg", "Mount Kenya.jpg"],
  KR: ["Gyeongbokgung Palace Seoul.jpg", "Seoul Gyeongbokgung Palace.jpg", "Gyeongbokgung Palace.jpg"],
  LI: ["Vaduz Castle.jpg", "Liechtenstein Vaduz.jpg"],
  LK: ["Sigiriya Sri Lanka.jpg", "Ella Sri Lanka.jpg"],
  LT: ["Vilnius Lithuania.jpg", "Gediminas Tower Vilnius.jpg"],
  LU: ["Luxembourg City panorama.jpg", "Grund Luxembourg City.jpg"],
  LV: ["Riga Latvia Old Town.jpg", "Riga old town.jpg"],
  MA: ["Jemaa el-Fnaa.jpg", "Marrakech Morocco.jpg", "Djemaa el-Fnaa.jpg", "Koutoubia Mosque Marrakech.jpg"],
  MC: ["Monaco Monte Carlo.jpg", "Monte Carlo Monaco.jpg"],
  MD: ["Orheiul Vechi Moldova.jpg", "Chisinau Moldova.jpg"],
  MK: ["Ohrid Macedonia.jpg", "Skopje Macedonia.jpg"],
  MU: ["Le Morne Mauritius.jpg", "Mauritius beach.jpg"],
  MX: ["Chichen Itza Mexico.jpg", "Teotihuacan Mexico.jpg"],
  NZ: ["Milford Sound New Zealand.jpg", "Queenstown New Zealand.jpg"],
  RO: ["Bran Castle Romania.jpg", "Peles Castle Romania.jpg"],
  SM: ["San Marino city.jpg", "Guaita tower San Marino.jpg"],
  SG: ["Marina Bay Sands Singapore.jpg", "Singapore Merlion.jpg"],
  SK: ["Bratislava Castle Slovakia.jpg", "Bratislava Castle.jpg"],
  US: ["Grand Canyon Arizona.jpg", "Grand Canyon National Park.jpg", "Statue of Liberty New York.jpg", "Grand Canyon view.jpg", "Yosemite Valley.jpg"],
  VA: ["Saint Peter's Square.jpg", "St Peter's Square Vatican.jpg"],
  VN: ["Ha Long Bay Vietnam.jpg", "Halong Bay Vietnam.jpg"],
  XK: ["Prizren Kosovo.jpg", "Prizen Kosovo.jpg"],
};

async function ok(fileName: string) {
  const url = new URL("https://commons.wikimedia.org/w/api.php");
  url.searchParams.set("action", "query");
  url.searchParams.set("titles", `File:${fileName}`);
  url.searchParams.set("prop", "imageinfo");
  url.searchParams.set("iiprop", "url");
  url.searchParams.set("format", "json");
  const res = await fetch(url, { headers: { "user-agent": "Emigro/1.0" } });
  if (!res.ok) return false;
  const json = (await res.json()) as { query?: { pages?: Record<string, { imageinfo?: unknown[]; missing?: string }> } };
  const page = Object.values(json.query?.pages ?? {})[0];
  return Boolean(page?.imageinfo?.length);
}

async function main() {
  const isos = process.argv.slice(2);
  for (const iso of isos.length ? isos : Object.keys(GUESSES)) {
    for (const guess of GUESSES[iso] ?? []) {
      await sleep(900);
      if (await ok(guess)) {
        console.log(`${iso}\t${guess.replace(/ /g, "_")}`);
        break;
      }
    }
  }
}

main();