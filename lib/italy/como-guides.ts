import { TULIPANI_LISTING_PATH } from "@/lib/italy/como-stay-path";

export type ComoGuideImage = {
  src: string;
  alt: string;
  caption: string;
  credit: string;
  creditUrl: string;
};

export type ComoGuideSection = {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
  table?: { columns: string[]; rows: string[][] };
  images?: ComoGuideImage[];
};

export type ComoGuide = {
  slug: string;
  title: string;
  seoTitle: string;
  description: string;
  excerpt: string;
  quickAnswer: string;
  category: string;
  published: string;
  updated: string;
  hero: string;
  heroAlt: string;
  heroCreditUrl: string;
  sections: ComoGuideSection[];
  faq: Array<{ q: string; a: string }>;
  officialSources: Array<{ title: string; url: string }>;
  /** Contextual tip for the Como flea-market Telegram (buy/sell second-hand). */
  mercatinoTip?: { headline: string; body: string };
};

export function comoStayUrl(
  guideSlug: string,
  placement: "early" | "context" | "final" | "property-image",
  destination: "tulipani" | "inventory",
): string {
  const url = new URL(
    destination === "tulipani"
      ? `https://www.comostay.net${TULIPANI_LISTING_PATH}`
      : "https://www.comostay.net/",
  );
  url.searchParams.set("utm_source", "emigro");
  url.searchParams.set("utm_medium", "guide");
  url.searchParams.set("utm_campaign", "lake_como_2026");
  url.searchParams.set("utm_content", `${guideSlug}-${placement}-${destination}`);
  return url.toString();
}

const COMO_STAY_URL = comoStayUrl("lake-como-hub", "context", "inventory");
const TULIPANI_URL = comoStayUrl("lake-como-hub", "context", "tulipani");

export const COMO_STAY = {
  siteUrl: COMO_STAY_URL,
  tulipaniUrl: TULIPANI_URL,
  apartmentName: "Apartment Tulipani 11",
  facts: ["Tremezzo", "4 guests", "2 bedrooms", "2 bathrooms", "air conditioning", "Wi-Fi"],
} as const;

/** Local Como flea-market / buy-sell Telegram — full public URL only (no invite hashes). */
export const COMO_MERCATINO_TG = {
  handle: "@comomercatino",
  url: "https://t.me/comomercatino",
  title: "Como. Mercatino delle pulci",
  blurb:
    "Local Como flea-market Telegram for second-hand buys and sells — furniture, kids gear, sports kit and short-stay extras.",
} as const;

function mercatinoLinkMd(): string {
  return `[${COMO_MERCATINO_TG.url}](${COMO_MERCATINO_TG.url}) (${COMO_MERCATINO_TG.handle})`;
}

const tulipaniImages: ComoGuideImage[] = [
  {
    src: "/images/como/tulipani-11-balcony.webp",
    alt: "Balcony at Apartment Tulipani 11 in Tremezzo",
    caption: "A quiet Tremezzo base with a balcony, close to the central-lake sights.",
    credit: "ComoStay · Tulipani 11",
    creditUrl: TULIPANI_URL,
  },
  {
    src: "/images/como/tulipani-11-living.webp",
    alt: "Living room at Apartment Tulipani 11 in Tremezzo",
    caption: "The apartment sleeps four and has two bedrooms and two bathrooms.",
    credit: "ComoStay · Tulipani 11",
    creditUrl: TULIPANI_URL,
  },
];

export const COMO_GUIDES: ComoGuide[] = [
  {
    slug: "lake-como-ferry-guide-timetables",
    title: "Lake Como ferries: routes, timetables and tickets",
    seoTitle: "Lake Como Ferry Guide: Timetables, Routes and Tickets",
    description:
      "How Lake Como ferries work: which pier to use for Bellagio, Varenna and Menaggio, crossing times, car ferries, tickets and what to do after the last boat.",
    excerpt:
      "Which pier to use, how long each crossing takes, where to buy the ticket and how to get back if you miss the last boat.",
    quickAnswer:
      "Lake Como’s public boats are run by Navigazione Laghi. In the middle of the lake, a ferry for cars and foot passengers links Cadenabbia, Bellagio, Menaggio and Varenna: Cadenabbia to Bellagio takes about 10 minutes, Bellagio to Varenna about 15. Passenger boats also call at Tremezzo, Lenno and Como. Timetables change several times a year, so check the operator’s page for your date and be at the pier about 20 minutes early.",
    category: "Ferries",
    published: "2026-10-05",
    updated: "2026-12-30",
    hero: "/images/como/lake-como-ferries.webp",
    heroAlt: "Passenger ferry crossing Lake Como",
    heroCreditUrl: "https://www.pexels.com/photo/a-boat-is-floating-on-the-water-near-a-mountain-28267234/",
    sections: [
      {
        heading: "Which ferry goes where",
        paragraphs: [
          "There are two kinds of boat, and mixing them up is the usual mistake. The car ferry, marked “Traghetto” in the timetable, shuttles between Cadenabbia, Bellagio, Menaggio and Varenna and also takes foot passengers. Passenger boats run the length of the lake between Como and Colico and stop at villages such as Lenno and Tremezzo. They do not take cars.",
          "The times below are the crossing times printed in the operator’s timetable.",
        ],
        table: {
          columns: ["Crossing", "Time on board", "Good to know"],
          rows: [
            ["Cadenabbia – Bellagio", "About 10 minutes", "The quickest way across from the Tremezzo side"],
            ["Cadenabbia – Varenna", "About 30 minutes", "Direct sailings are few; most trips change at Bellagio"],
            ["Bellagio – Varenna", "About 15 minutes", "Varenna has the railway station"],
            ["Menaggio – Varenna", "About 15 minutes", "Handy for the train if you stay further north"],
            ["Menaggio – Bellagio", "About 15 minutes", "Some sailings go through Varenna and take 30 minutes"],
          ],
        },
      },
      {
        heading: "Ferries from Tremezzo: which pier to use",
        paragraphs: [
          "Tremezzo has its own passenger pier, but not every boat stops there. For Bellagio, Varenna or Menaggio, the ferry from Cadenabbia, the next village north, usually gives you more departures.",
          "Tremezzina is the name of the municipality, not a pier. Timetables list the individual stops, so look for Tremezzo, Lenno or Cadenabbia.",
        ],
        table: {
          columns: ["Pier", "Use it for", "Good to know"],
          rows: [
            ["Tremezzo", "Passenger boats; Villa Carlotta", "The villa is about 400 m from the pier"],
            ["Cadenabbia", "Bellagio, Varenna, Menaggio", "Car ferry, also open to foot passengers"],
            ["Lenno", "Villa del Balbianello, the Greenway", "Not every boat calls here"],
            ["Como", "Como city and trains to Milan", "The slow boat is a long scenic ride; fast boats cost more"],
          ],
        },
      },
      {
        heading: "How to read the ferry timetable",
        paragraphs: [
          "Open [Navigazione Laghi’s Lake Como page](https://www.navigazionelaghi.it/en/tickets-and-timetables-lake-como/) and pick the period that includes your travel day. There are two tables to know: Como–Colico for passenger boats, and Bellagio–Cadenabbia–Varenna–Menaggio for the car ferry.",
          "Each table has a weekday column (feriali) and a Sunday and holiday column (festivi). Italian public holidays follow the second one. An empty cell means the boat does not stop at that pier.",
        ],
        bullets: [
          "Be at the ticket office about 20 minutes before departure. That is the operator’s own advice, and summer queues can be longer.",
          "Check the return sailing before you leave, not only the outward one.",
          "If several boats are waiting, ask staff which one is yours.",
          "Wind and waves can cancel sailings even when the timetable says otherwise.",
        ],
      },
      {
        heading: "Tickets, cars and step-free access",
        paragraphs: [
          "Buy at the pier ticket office. If it is closed, or the pier has none, you can buy on board at the normal price. If the office is open and you board without a ticket, the operator’s timetable lists a €1 surcharge per passenger, bag or vehicle. Fast boats cost more than slow ones.",
          "Cars can only travel between the four stops marked “Traghetto”: Cadenabbia, Bellagio, Menaggio and Varenna. Space is limited, so arrive early in high season.",
          "Step-free boarding depends on the boat and on the water level. Contact the operator before you travel if you need it. Passengers with disabilities can always buy on board without the surcharge.",
        ],
      },
      {
        heading: "Three easy day trips by boat",
        paragraphs: [
          "Bellagio is the simplest: cross from Cadenabbia and come back the same way. For Varenna, change at Bellagio or catch one of the direct sailings, and check the last boat west before you sit down to dinner.",
          "For Como city, take the boat one way for the views and the C110 bus back if the times suit you better. For Villa del Balbianello, get off at Lenno and allow about 25 minutes for the uphill walk to the gate. Our [guide to the best things to do on Lake Como](/en/guides/best-things-to-do-lake-como-tremezzo) shows how to combine them.",
        ],
        table: {
          columns: ["Day trip", "Going", "Coming back"],
          rows: [
            ["Bellagio", "Cadenabbia to Bellagio", "Note the last ferry to Cadenabbia"],
            ["Varenna", "Cadenabbia to Varenna, often via Bellagio", "The last boat may leave earlier than from Bellagio"],
            ["Como city", "Passenger boat from Tremezzo", "Boat, or C110 bus"],
          ],
        },
      },
      {
        heading: "What to do if you miss the last boat",
        paragraphs: [
          "On the western shore, the C110 bus runs between Como, Argegno, Tremezzo, Menaggio and Colico. It will not take you across the water, so from Bellagio or Varenna you still need a boat or a taxi around the lake, which is a long drive.",
          "Save the bus timetable and a taxi number before a late dinner on the other side. The [transport guide](/en/guides/lake-como-yellow-pages-transport-services) has the official links.",
        ],
      },
      {
        heading: "Current timetable period",
        paragraphs: [
          "The winter timetable runs from 2 November 2026 to 14 March 2027. On weekdays the first ferry from Cadenabbia to Bellagio leaves at 5:50 and the last at 21:55; on Sundays and holidays it is 6:55 and 21:45. Service is reduced on 25 December and 1 January.",
          "The operator then publishes separate spring, summer and autumn timetables. Always use the one that covers your date.",
        ],
      },
      {
        heading: "Where to stay for the ferries",
        paragraphs: [
          "The middle of the western shore, around Tremezzo and Cadenabbia, keeps crossings short. Tulipani 11 is a two-bedroom apartment for four in Tremezzo, listed as 1.2 km from the pier and the bus stop.",
          `See [Tulipani 11](${TULIPANI_URL}), or [other ComoStay homes](${COMO_STAY_URL}) if you need different dates or more space.`,
        ],
        images: tulipaniImages,
      },
      {
        heading: "How we checked this",
        paragraphs: [
          "Checked on 30 December 2026 against Navigazione Laghi’s Lake Como page and its winter 2026/27 timetable, and ASF Autolinee’s line search. Older guides call the western-shore bus C10; the operator now lists it as C110.",
        ],
      },
    ],
    faq: [
      { q: "Is there a ferry stop in Tremezzo?", a: "Yes, for passenger boats, though not every boat stops there. The car ferry leaves from Cadenabbia, the next village north, and takes foot passengers too." },
      { q: "How long is the ferry from Cadenabbia to Bellagio?", a: "About 10 minutes. From Bellagio it is about 15 minutes more to Varenna." },
      { q: "Can I take a car on the Lake Como ferry?", a: "Yes, but only between Cadenabbia, Bellagio, Menaggio and Varenna, on sailings marked Traghetto." },
      { q: "Do I need to buy Lake Como ferry tickets in advance?", a: "You can buy at the pier. Arrive about 20 minutes early, and earlier in summer. If the ticket office is closed, buy on board at the normal price." },
      { q: "Are Lake Como ferry times the same all year?", a: "No. There are separate winter, spring, summer and autumn timetables, and Sundays and holidays differ from weekdays." },
      { q: "How do I get back to Tremezzo if I miss the last boat?", a: "From places on the western shore, use the C110 bus or a taxi. From Bellagio or Varenna you need a taxi around the lake, so check the last ferry before you go." },
    ],
    officialSources: [
      { title: "Navigazione Laghi: Lake Como tickets and timetables", url: "https://www.navigazionelaghi.it/en/tickets-and-timetables-lake-como/" },
      { title: "Navigazione Laghi: winter 2026/27 timetable (PDF)", url: "https://www.navigazionelaghi.it/wp-content/uploads/2026/11/Orari_Web-I26-27.pdf" },
      { title: "ASF Autolinee: bus lines and timetables", url: "https://www.asfautolinee.it/search-for-lines-and-schedules/?lang=en" },
      { title: "Villa Carlotta: how to get there", url: "https://www.villacarlotta.it/en/visit/" },
    ],
    mercatinoTip: {
      headline: "Buy and sell second-hand around Como",
      body: `Need a pushchair, a bike or a beach bag for a week? People buy and sell in the local Telegram channel ${COMO_MERCATINO_TG.title}: ${mercatinoLinkMd()}. It has nothing to do with the ferry company.`,
    },
  },
  {
    slug: "lake-como-hiking-best-trails",
    title: "Best hikes on Lake Como: five trails for every level",
    seoTitle: "Best Hikes on Lake Como: 5 Trails, Easy to Hard",
    description:
      "Five Lake Como hikes with walking times and climbs: Greenway del Lario, San Martino, Rifugio Menaggio and Monte Grona, Monte Crocione and the Viandante.",
    excerpt:
      "From a flat-ish walk between villages to a full mountain day, with walking times, climbs and how to reach each start without a car.",
    quickAnswer:
      "The easiest good hike on Lake Como is the Greenway del Lario, just over 10 km between Colonno and Griante, with bus and boat stops along the way. For a quick view, climb to San Martino church above Griante: about 1 hour 15 minutes up and 275 m of ascent. For a mountain day, walk from Breglia to Rifugio Menaggio in about 1 hour 45 minutes and continue to Monte Grona if the weather holds.",
    category: "Hiking",
    published: "2026-10-05",
    updated: "2026-12-30",
    hero: "/images/como/lake-como-hiking.webp",
    heroAlt: "Mountain trail above Lake Como",
    heroCreditUrl: "https://www.pexels.com/photo/stunning-view-of-lake-como-and-alpine-mountains-35444658/",
    sections: [
      {
        heading: "Lake Como hikes compared",
        paragraphs: [
          "Times are one way, at a steady pace and without stops. Apps often show different distances because people start recording in different places.",
        ],
        table: {
          columns: ["Trail", "Level", "Time and climb", "Why go"],
          rows: [
            ["Greenway del Lario", "Easy", "10+ km; two hours to a full day", "Villages, villas, easy to stop early"],
            ["San Martino, Griante", "Moderate", "1 h 15 min up, 275 m climb", "The best view for the effort"],
            ["Rifugio Menaggio", "Moderate", "1 h 45 min up from Breglia, 650 m climb", "Mountain hut above the lake"],
            ["Monte Grona", "Hard", "Another 1 h 15 min and 336 m from the hut", "Rocky summit, wide views"],
            ["Monte Crocione", "Hard", "A full mountain day from the lake", "The ridge above Tremezzo"],
            ["Sentiero del Viandante", "Moderate", "Four stages; walk one", "Go one way, return by train"],
          ],
        },
      },
      {
        heading: "1. Greenway del Lario: the easy walk",
        paragraphs: [
          "The Greenway starts in Colonno and runs for just over 10 km through Sala Comacina, Ossuccio, Lenno, Mezzegra and Tremezzo to Griante. It follows old lanes, stretches of lakefront and some parts beside the road, so it feels like a walk through villages rather than a forest trail.",
          "From Tremezzo, go south towards Lenno and Ossuccio for the most to see, or north to Villa Carlotta and the ferry at Cadenabbia. With bus and boat stops on the way, you never have to walk back.",
        ],
        bullets: [
          "Good for families, mixed groups and your first or last day.",
          "Expect paving, lanes and some steps. It is not flat all the way, and pushchairs will struggle in places.",
          "Follow the Greenway signs and check the map at village junctions.",
          "Start early in July and August, because shade comes and goes.",
        ],
      },
      {
        heading: "2. San Martino above Griante: the quick view",
        paragraphs: [
          "The small church of San Martino stands at 475 m on the cliffs above Griante and looks straight across to Bellagio. From Cadenabbia the walk takes about 1 hour 15 minutes, with 275 m of climbing on a clear path.",
          "Start in Griante or Cadenabbia, follow the signs for San Martino and come back the same way. Wear proper shoes: the stones are slippery after rain, especially going down.",
        ],
      },
      {
        heading: "3. Monte Crocione: the big day above Tremezzo",
        paragraphs: [
          "Monte Crocione is the mountain right behind Tremezzo. Starting from the lake means a long climb. You can start higher, near Rifugio Venini, but the road is narrow and snow can close it in the cold months.",
          "There is no single distance to quote, because starts from the lake, Boffalora and Venini are different hikes. Use a current map from CAI, the Italian Alpine Club, and ask locally about the road.",
        ],
        bullets: [
          "Go only in settled weather, with boots and an offline map.",
          "Low cloud hides the landmarks on the ridge. Turn back if you lose sight of the path.",
          "After snow, leave it to people with winter equipment and experience.",
        ],
      },
      {
        heading: "4. Rifugio Menaggio and Monte Grona: hut and summit",
        paragraphs: [
          "From Breglia, a village above Menaggio at about 750 m, a 5 km path climbs 650 m to Rifugio Menaggio at around 1,400 m. Allow 1 hour 45 minutes. The hut has a terrace over the lake and is a good goal in itself.",
          "Monte Grona rises behind the hut. The normal route takes another 1 hour 15 minutes and 336 m of climbing over rougher, rockier ground. Decide at the hut, based on the weather and how everyone feels.",
          "Check that the hut is open before you count on lunch, and look up the return bus from Breglia before you start.",
        ],
      },
      {
        heading: "5. Sentiero del Viandante: walk one way, return by train",
        paragraphs: [
          "This old travellers’ path follows the eastern shore from Abbadia Lariana to Piantedo in four stages: Abbadia Lariana to Lierna, Lierna to Vezio, Vezio to Dervio, and Dervio to Piantedo. The railway runs along the same shore, so you can walk one stage and take the train back.",
          "From the western side, take the ferry to Varenna, just below Vezio. The [ferry guide](/en/guides/lake-como-ferry-guide-timetables) explains the crossing. Note that the San Martino church at the start of stage one is in Abbadia Lariana, not the one above Griante.",
        ],
      },
      {
        heading: "When to go and what to bring",
        paragraphs: [
          "April to June and September to October are usually the most comfortable months lower down. In summer, start early to avoid the heat and afternoon storms. Above 1,000 m, snow can stay into spring even when it is warm by the lake.",
        ],
        bullets: [
          "Shoes with grip for everything except the Greenway.",
          "Enough water: do not count on fountains above the villages.",
          "The route saved offline, and a layer for the wind at the top.",
          "In an emergency, call 112.",
        ],
      },
      {
        heading: "Where to stay for hiking",
        paragraphs: [
          "Tremezzo puts you on the Greenway and close to Griante. Tulipani 11 sleeps four and has a washing machine, two bathrooms and a kitchen, which you will be glad of after a muddy day.",
          `See [Tulipani 11](${TULIPANI_URL}), or [other ComoStay homes](${COMO_STAY_URL}) for a different village or group size.`,
        ],
        images: tulipaniImages,
      },
      {
        heading: "How we checked this",
        paragraphs: [
          "Checked on 30 December 2026. Times and climbs for San Martino, Rifugio Menaggio and Monte Grona come from the Menaggio tourist office and the local CAI section. The Greenway and Viandante routes come from the Lake Como tourism site. We give no figures for Monte Crocione because they depend on where you start.",
        ],
      },
    ],
    faq: [
      { q: "What is the easiest hike on Lake Como?", a: "The Greenway del Lario. It links villages on the western shore, and you can stop at a bus or boat stop whenever you like." },
      { q: "How long is the Lake Como Greenway?", a: "Just over 10 km, from Colonno to Griante. Many people walk only the part between Lenno and Tremezzo." },
      { q: "How long does it take to walk up to San Martino?", a: "About 1 hour 15 minutes from Cadenabbia, with 275 m of climbing. Coming down is quicker." },
      { q: "Can children walk the Lake Como Greenway?", a: "Yes, but there are steps, village streets and parts beside the road. Choose a short section and watch the crossings." },
      { q: "Is Monte Crocione suitable for beginners?", a: "No. It is a long mountain day that needs map-reading, good weather and proper boots. Try San Martino or Rifugio Menaggio first." },
      { q: "Can I hike on Lake Como without a car?", a: "Yes. The Greenway has buses and boats along it, San Martino starts near the Cadenabbia ferry, and the Sentiero del Viandante follows the railway." },
      { q: "When is the best time to hike on Lake Como?", a: "Spring and autumn for the lower trails, summer to early autumn for the summits. Check for snow on the high routes outside those months." },
    ],
    officialSources: [
      { title: "Lake Como: Greenway del Lario", url: "https://www.lakecomo.is/en/experience/greenway-del-lario/" },
      { title: "Menaggio tourist office: San Martino", url: "https://menaggio.com/en/trails/san-martino/" },
      { title: "Menaggio tourist office: Rifugio Menaggio", url: "https://menaggio.com/en/trails/rifugio-menaggio" },
      { title: "Lake Como: Sentiero del Viandante", url: "https://www.lakecomo.is/en/experience/sentiero-del-viandante/" },
      { title: "Lake Como: more hikes", url: "https://www.lakecomo.is/en/experiences/sports/hiking/" },
    ],
    mercatinoTip: {
      headline: "Buy or sell used hiking kit around Como",
      body: `Poles, boots or a child carrier for one week? Try the local second-hand Telegram channel ${COMO_MERCATINO_TG.title}: ${mercatinoLinkMd()}.`,
    },
  },
  {
    slug: "madesimo-ski-trip-from-lake-como",
    title: "Skiing near Lake Como: a day trip to Madesimo",
    seoTitle: "Skiing near Lake Como: Madesimo Day Trip Guide",
    description:
      "How to ski Madesimo from Lake Como: the drive, where to park, Sky Express times, ski pass prices, Tuesday and Thursday discounts, ski hire and night skiing.",
    excerpt:
      "How far it is, where to park, what the pass costs and when it makes more sense to stay overnight.",
    quickAnswer:
      "Madesimo is a proper Alpine ski area within day-trip range of Lake Como: 104 km and about two hours from Como in normal conditions, with 11 lifts and around 40 km of slopes. Day-trippers can park free at Campodolcino and ride the Sky Express funicular up in about three minutes. The season usually runs from late November to early April. Helmets are compulsory for everyone, and Tuesday and Thursday passes are discounted outside holiday periods.",
    category: "Skiing",
    published: "2026-10-05",
    updated: "2026-12-30",
    hero: "/images/como/madesimo-ski.webp",
    heroAlt: "Winter mountain scene in Madesimo",
    heroCreditUrl: "https://www.pexels.com/photo/snowmobiler-in-snowy-madesimo-mountains-36770831/",
    sections: [
      {
        heading: "Is Madesimo a day trip from Lake Como?",
        paragraphs: [
          "Yes, by car, if you leave early and at least know the basics of skiing. The local tourist office gives 104 km and about two hours from Como, and 85 km and about an hour and a half from Lecco. From Tremezzo you drive north along the lake, join the SS36 towards Chiavenna, then climb through Campodolcino to Madesimo. Allow extra time for snow and weekend traffic.",
          "First-timers who still need boots, a lesson and a slow start will enjoy it more with a night in the valley.",
        ],
        bullets: [
          "Check the road and weather before you leave.",
          "Carry snow chains or use winter tyres, and keep the chains where you can reach them.",
          "Book ski hire and lessons ahead, and leave slack before the lesson.",
          "If the upper road or the village car parks look bad, stop at Campodolcino and take the funicular.",
        ],
      },
      {
        heading: "Where to start: Madesimo village or Campodolcino",
        paragraphs: [
          "It is one ski area with one pass and connected slopes, so you are only choosing where to park and hire skis.",
          "From Madesimo village, the Larici cabin lift takes you up towards 1,900 m. Start here if your ski school or hire shop is in the village, or if you want the snowpark or night skiing.",
          "From Campodolcino, the Sky Express runs underground from 1,082 m to Alpe Motta at 1,721 m in about three minutes. There is a large free car park next to the ticket office on the SP1 road, which makes it the easier choice for a day trip.",
        ],
        table: {
          columns: ["Start", "Best for", "Watch out for"],
          rows: [
            ["Madesimo village", "Staying overnight, snowpark, night skiing, skiing back to town", "Parking fills up on busy weekends"],
            ["Campodolcino, Sky Express", "Day trips, free parking", "The last ride down"],
          ],
        },
      },
      {
        heading: "Sky Express times",
        paragraphs: [
          "In winter the funicular runs roughly every half hour, from 7:50 to 17:30. The 7:50 ride is only for people on foot, not skiers. In the 2026/27 timetable, the first ride for skiers is at 8:45 from Monday to Friday, and at 8:15 at weekends and in holiday periods.",
          "The company can change or cancel rides without notice, so look at the [timetable](https://www.madesimo.eu/it/esperienze/funicolare-sky-express/) again on the morning you go.",
        ],
      },
      {
        heading: "Slopes, snowpark and closed areas",
        paragraphs: [
          "The ski area advertises 11 lifts, 34 slopes and about 40 km of runs, from easy blues to blacks, spread over Madesimo, Campodolcino and Piuro. What is open changes daily, so check the [live lift and slope board](https://www.skiareavalchiavenna.it/en/).",
          "Two famous areas may be closed. The tourist office says Val di Lei will reopen when its new lifts are ready, and the lifts for the Canalone off-piste run are being modernised. Do not plan a trip around either unless the live board shows them open.",
          "MadePark, the snowpark, is at about 1,800 m, reached by the Larici cabin or the Montalto chairlift. It has jumps of 2, 4 and 6 metres plus boxes and rails, and the layout changes through the season.",
        ],
        table: {
          columns: ["What", "Details"],
          rows: [
            ["Slopes", "About 40 km, 11 lifts, blue to black"],
            ["Snowpark", "MadePark at about 1,800 m; no extra ticket; start from the village"],
            ["Night skiing", "Pianello and Montalto slopes, on selected evenings"],
            ["Other snow sports", "Cross-country and ski touring on marked routes when open"],
            ["Val di Lei and Canalone", "Waiting for new lifts; check the live board"],
          ],
        },
      },
      {
        heading: "Ski pass prices and how to pay less",
        paragraphs: [
          "Prices depend on the date. These are one-day prices for the 2026/27 season, which runs from 27 November 2026 to 4 April 2027. Check the [official price page](https://www.skiareavalchiavenna.it/prezzi/) before you buy, because the periods move every year.",
          "The cheapest days are usually Tuesdays and Thursdays, when the ski area sells a discounted day pass called RidottoDì. It was 30% off in 2025/26, with 15% off lessons and hire at participating schools and shops. For 2026/27 it is not valid on 8 December, from 25 December to 6 January, or from 6 to 14 February.",
          "A half-day pass is worth a look if the drive takes longer than planned or a beginner will spend half the day in a lesson.",
        ],
        table: {
          columns: ["Period in 2026/27", "Adult", "Junior", "Senior", "Child"],
          rows: [
            ["Pre-season: 27 Nov – 4 Dec, 9 – 24 Dec", "€41", "€33", "€38", "€23"],
            ["Low: 7 – 29 Jan, 15 Mar – 4 Apr", "€56", "€45", "€49", "€30"],
            ["High: 5 – 8 Dec, 25 Dec – 6 Jan, 30 Jan – 14 Mar", "€59", "€47", "€54", "€33"],
          ],
        },
        bullets: [
          "Junior means born 2010–2017, senior born in 1962 or earlier, child born in 2018 or later.",
          "Bring ID for reduced prices. Passes for more than three days need a photo.",
        ],
      },
      {
        heading: "Helmets, insurance and piste rules",
        paragraphs: [
          "Italy made helmets compulsory for skiers and snowboarders of all ages in 2025 (Decree-Law 96/2025). Bring one or hire one for every person in your group.",
          "You also need third-party liability cover to ski on Italian pistes. Check whether your travel insurance includes it before you leave. Skiing under the influence of alcohol or drugs is illegal.",
        ],
      },
      {
        heading: "A day plan from Tremezzo",
        paragraphs: [
          "Use this as a guide and adjust it to the lift times on the day.",
        ],
        table: {
          columns: ["Time", "Plan", "Why"],
          rows: [
            ["By 6:15", "Leave Tremezzo", "Leaves room for traffic and snow"],
            ["About 8:30", "Park at Campodolcino or in Madesimo", "Before the car parks fill"],
            ["8:30 – 9:15", "Collect skis and passes", "Order both ahead if you can"],
            ["9:15 – 12:30", "Ski", "Usually the best snow of the day"],
            ["12:30 – 13:15", "Lunch", "On the mountain or in the village"],
            ["13:15 – 15:30", "Ski again", "Stop before you are tired"],
            ["By 16:00", "Return skis and drive down", "Less of the drive in the dark"],
          ],
        },
      },
      {
        heading: "Beginners, families and ski hire",
        paragraphs: [
          "Book the ski school and the hire shop at the same base. A lesson in Madesimo village does not work if you have parked and hired skis at Campodolcino.",
          "Send heights, weights, shoe sizes and levels the day before, and ask if helmets and damage cover are included. With first-timers, a night in the valley beats a 6:00 start.",
        ],
      },
      {
        heading: "Night skiing in Madesimo",
        paragraphs: [
          "On selected evenings the Pianello and Montalto slopes are lit and the Larici cabin runs late. In past seasons it ran from 19:00 to 22:45 with a separate €22 ticket, on only a few dates. We could not find the 2026/27 dates, so ask the tourist office before you plan around it.",
          "Do not add it to a day trip from the lake. Stay the night in Madesimo or Campodolcino instead.",
        ],
      },
      {
        heading: "Getting to Madesimo without a car",
        paragraphs: [
          "Take the train to Chiavenna, about 20 km below Madesimo, then the bus up the valley. The tourist office says buses connect with the trains. From Tremezzo you first need to reach a station at Como, Varenna or Colico, so it is a long day with several changes.",
          "If you do not drive, spend a night in Chiavenna, Campodolcino or Madesimo.",
        ],
      },
      {
        heading: "Where to stay",
        paragraphs: [
          "For several days of skiing in a row, stay in the valley. For one ski day during a lake holiday, Tremezzo works: Tulipani 11 sleeps four and has two bathrooms, a kitchen, a washing machine and heating.",
          `See [Tulipani 11](${TULIPANI_URL}) or [other ComoStay homes](${COMO_STAY_URL}).`,
          "Madesimo’s tourist office is at Via alle Scuole 12, phone +39 0343 53015, email info@madesimo.eu.",
        ],
        images: tulipaniImages,
      },
      {
        heading: "Before you leave in the morning",
        paragraphs: [
          "If two of these are not in order, spend the day by the lake and ski another time.",
        ],
        bullets: [
          "Lifts and slopes are open on the live board.",
          "You know the first and last Sky Express or village lift.",
          "Passes are booked and everyone has a helmet.",
          "Hire shop and ski school are at the base where you will park.",
          "The road is clear and you have winter tyres or chains.",
          "Everyone agrees when to drive back.",
        ],
      },
      {
        heading: "How we checked this",
        paragraphs: [
          "Checked on 30 December 2026 against Madesimo Turismo and Skiarea Valchiavenna: season dates, day-pass prices, Sky Express timetable, driving times and the Tuesday and Thursday offer. The 2026/27 offer page does not state the percentage, so the 30% is last season’s figure. Night-skiing hours and price are also from past seasons.",
        ],
      },
    ],
    faq: [
      { q: "Can you ski near Lake Como?", a: "Yes. Madesimo, in the mountains north of the lake, has 11 lifts and about 40 km of slopes. It is about two hours by car from Como." },
      { q: "How far is Madesimo from Lake Como?", a: "104 km and about two hours from Como, or 85 km and about an hour and a half from Lecco, in normal conditions." },
      { q: "Where should I park for skiing in Madesimo?", a: "For a day trip, use the free car park at the Sky Express in Campodolcino. Park in the village if your ski school or hire shop is there." },
      { q: "How much is a ski pass in Madesimo?", a: "In 2026/27 an adult day pass costs €41 in pre-season, €56 in low season and €59 in high season. Tuesdays and Thursdays are discounted outside holiday periods." },
      { q: "When is the ski season in Madesimo?", a: "Usually from late November to early April. The 2026/27 season runs from 27 November to 4 April." },
      { q: "Do adults need a ski helmet in Italy?", a: "Yes. Helmets have been compulsory for all ages since the 2025/26 season." },
      { q: "Is Madesimo good for beginners?", a: "Yes. Book lessons and ski hire at the same base, and stay overnight if you can." },
      { q: "Are Val di Lei and the Canalone open?", a: "Not confirmed. Both are waiting for new or modernised lifts, so check the live board on the day." },
      { q: "Can I get to Madesimo by public transport?", a: "Yes, by train to Chiavenna and then by bus. From Tremezzo that is too many changes for a comfortable day trip." },
      { q: "Where can I buy or sell used skis around Como?", a: `In the local Telegram channel ${COMO_MERCATINO_TG.title} at ${COMO_MERCATINO_TG.url}. For a single day, hiring at the resort is simpler.` },
    ],
    mercatinoTip: {
      headline: "Buy or sell used skis around Como",
      body: `Second-hand skis, boots, boards and helmets come up in the local Telegram channel ${COMO_MERCATINO_TG.title}: ${mercatinoLinkMd()}. Check bindings and boot fit in person, and do not pay before you have seen the kit.`,
    },
    officialSources: [
      { title: "Madesimo Turismo: skiing in Madesimo", url: "https://www.madesimo.eu/en/experiences/ski-madesimo/" },
      { title: "Skiarea Valchiavenna: live lifts and slopes", url: "https://www.skiareavalchiavenna.it/en/" },
      { title: "Skiarea Valchiavenna: prices", url: "https://www.skiareavalchiavenna.it/prezzi/" },
      { title: "Skiarea Valchiavenna: Tuesday and Thursday discount", url: "https://www.skiareavalchiavenna.it/en/ridottodi/" },
      { title: "Madesimo Turismo: Sky Express", url: "https://www.madesimo.eu/it/esperienze/funicolare-sky-express/" },
      { title: "Sky Express: winter 2026/27 timetable (PDF)", url: "https://www.madesimo.eu/app/uploads/2026/10/Sky-Express-Orario-Invernale-2026-2027_IT.pdf" },
      { title: "Madesimo Turismo: getting there", url: "https://www.madesimo.eu/it/informazioni-utili/info-mobilita/" },
      { title: "Madesimo Turismo: RidottoDì 2025/26", url: "https://www.madesimo.eu/it/inverno/ridottodi-martedi-e-giovedi-sulla-neve/" },
    ],
  },
  {
    slug: "lake-como-yellow-pages-transport-services",
    title: "Getting around Lake Como without a car",
    seoTitle: "Getting Around Lake Como Without a Car: Bus, Train, Boat",
    description:
      "Lake Como by public transport: the C110 bus, ferries, nearest train stations to Tremezzo and Bellagio, taxis, plus pharmacies and emergency numbers.",
    excerpt:
      "Buses, trains, boats and taxis around Tremezzo, and the numbers to keep on your phone.",
    quickAnswer:
      "You can visit Lake Como without a car. Trains stop at Como on the south-western end and at Varenna on the eastern shore. From Como, the C110 bus follows the western shore through Tremezzo and Menaggio to Colico. From Varenna, take the ferry across to Bellagio, Menaggio or Cadenabbia. Tremezzo and Bellagio have no railway station. In an emergency, call 112.",
    category: "Transport",
    published: "2026-10-05",
    updated: "2026-12-30",
    hero: "/images/como/lake-como-directory.webp",
    heroAlt: "Bus and ferry connections around Lake Como",
    heroCreditUrl: "https://www.pexels.com/photo/scenic-view-of-lake-como-with-ferry-and-historic-buildings-31780481/",
    sections: [
      {
        heading: "Bus, train and boat at a glance",
        paragraphs: [
          "Three companies cover almost every trip. Each has its own timetable and tickets.",
        ],
        table: {
          columns: ["Transport", "Operator", "Where it goes"],
          rows: [
            ["Bus C110", "ASF Autolinee", "Como – Argegno – Tremezzo – Menaggio – Colico"],
            ["Boats", "Navigazione Laghi", "Up and down the lake, and across between Cadenabbia, Bellagio, Menaggio and Varenna"],
            ["Regional trains", "Trenord", "Milan to Como; Milan to Varenna and Colico"],
            ["Long-distance trains", "Trenitalia", "Como San Giovanni to the rest of Italy and Switzerland"],
          ],
        },
      },
      {
        heading: "How to get to Tremezzo from Milan",
        paragraphs: [
          "There is no station in Tremezzo or anywhere else in Tremezzina, so every route ends with a bus or a boat.",
        ],
        bullets: [
          "Through Como: take a train to Como San Giovanni or Como Nord Lago, then the C110 bus or a boat. Como Nord Lago is by the lakefront.",
          "Through Varenna: take a train to Varenna-Esino, walk down to the pier and cross by ferry to Cadenabbia, sometimes with a change at Bellagio.",
          "With a late flight, check the last bus and the last boat before you book. If they do not fit, arrange a transfer.",
        ],
      },
      {
        heading: "The C110 bus along the western shore",
        paragraphs: [
          "The C110 links Como, Argegno, Tremezzo, Menaggio and Colico. Older guides and maps still call it C10. Tremezzo has several stops along the road, including one at Villa Carlotta and one at the pier, so note the name of yours.",
          "Times differ between school terms, summer, Sundays and holidays. The winter timetable runs from 14 September 2026 to 8 June 2027. Check your day in the [ASF timetable search](https://www.asfautolinee.it/search-for-lines-and-schedules/?lang=en) instead of trusting a map app for the last bus.",
        ],
      },
      {
        heading: "Boats across the lake",
        paragraphs: [
          "The ferry between Cadenabbia, Bellagio, Menaggio and Varenna takes foot passengers and cars. Crossings last from 10 to 30 minutes. Passenger boats also stop at Tremezzo and Lenno.",
          "Our [Lake Como ferry guide](/en/guides/lake-como-ferry-guide-timetables) explains the piers, tickets and what to do after the last boat.",
        ],
      },
      {
        heading: "Taxis and late arrivals",
        paragraphs: [
          "There are far fewer taxis than in Milan, and you cannot rely on ride-hailing apps. Book ahead for early mornings and evenings, and agree the price and the pick-up point in writing. The lake road is narrow and drivers cannot wait everywhere.",
          "Send the driver a map pin. Village and street names repeat around the lake, and “Tremezzo” alone is not enough.",
        ],
      },
      {
        heading: "Emergency numbers and pharmacies",
        bullets: [
          "112 for police, fire and medical emergencies.",
          "116117 for a doctor when it is not an emergency, where the service is available.",
          "For a pharmacy at night or on a holiday, look up the local on-duty list and phone before you go.",
          "In a serious case, call 112 and let them choose the hospital.",
        ],
        paragraphs: [
          "Save your accommodation’s full address in Italian. You will need it for an ambulance or a taxi.",
        ],
      },
      {
        heading: "Shops, tourist offices and opening hours",
        paragraphs: [
          "Buy food before Sundays and public holidays, when village shops may close or keep short hours.",
          "For the villas, use their own websites. Our guide to the [best things to do on Lake Como](/en/guides/best-things-to-do-lake-como-tremezzo) has the opening dates and links.",
        ],
      },
      {
        heading: "Second-hand market on Telegram",
        paragraphs: [
          `Locals buy and sell furniture, children’s things, bikes and skis in the public Telegram channel ${COMO_MERCATINO_TG.title}: ${mercatinoLinkMd()}.`,
          "Meet in a public place and do not pay before you see the item. For transport and emergencies, use the official sources on this page.",
        ],
      },
      {
        heading: "Where to stay without a car",
        paragraphs: [
          "Choose a village with both a bus stop and a pier. Tremezzo has both. Tulipani 11, a two-bedroom apartment for four, is listed as 1.2 km from each, with check-in from 16:00 and check-out by 10:00.",
          `See [Tulipani 11](${TULIPANI_URL}) or [other ComoStay homes](${COMO_STAY_URL}).`,
        ],
        images: tulipaniImages,
      },
      {
        heading: "How we checked this",
        paragraphs: [
          "Checked on 30 December 2026 against ASF Autolinee, Navigazione Laghi and Villa Carlotta’s directions page. We leave out most departure times because each operator changes them several times a year.",
        ],
      },
    ],
    faq: [
      { q: "Can you visit Lake Como without a car?", a: "Yes. Trains reach Como and Varenna, the C110 bus runs along the western shore, and ferries cross the middle of the lake." },
      { q: "What is the nearest train station to Tremezzo?", a: "There is none in Tremezzo. Use Como San Giovanni or Como Nord Lago and then the bus or boat, or Varenna-Esino and then the ferry." },
      { q: "What is the nearest train station to Bellagio?", a: "Varenna-Esino, across the water. The ferry from Varenna to Bellagio takes about 15 minutes." },
      { q: "Which bus goes to Tremezzo?", a: "The C110, run by ASF Autolinee, between Como, Menaggio and Colico. It used to be called C10." },
      { q: "Is there Uber on Lake Como?", a: "Do not rely on it. Book a local taxi or a transfer in advance, especially in the evening." },
      { q: "What is the emergency number in Italy?", a: "112, for police, fire and medical emergencies." },
      { q: "Where can I buy second-hand things near Como?", a: `In the public Telegram channel ${COMO_MERCATINO_TG.title} at ${COMO_MERCATINO_TG.url}.` },
    ],
    officialSources: [
      { title: "ASF Autolinee: bus lines and timetables", url: "https://www.asfautolinee.it/search-for-lines-and-schedules/?lang=en" },
      { title: "Navigazione Laghi: Lake Como boats", url: "https://www.navigazionelaghi.it/en/tickets-and-timetables-lake-como/" },
      { title: "Trenord: train times and tickets", url: "https://www.trenord.it/en/" },
      { title: "Villa Carlotta: how to get to Tremezzo", url: "https://www.villacarlotta.it/en/visit/" },
      { title: "European Commission: the 112 emergency number", url: "https://digital-strategy.ec.europa.eu/en/policies/112" },
    ],
    mercatinoTip: {
      headline: "Buy and sell second-hand around Como",
      body: `Furniture, children’s things and sports kit change hands in the local Telegram channel ${COMO_MERCATINO_TG.title}: ${mercatinoLinkMd()}.`,
    },
  },
  {
    slug: "best-things-to-do-lake-como-tremezzo",
    title: "10 best things to do on Lake Como, with a three-day plan",
    seoTitle: "10 Best Things to Do on Lake Como + 3-Day Itinerary",
    description:
      "The best things to do on Lake Como: Villa Carlotta, Villa del Balbianello, Bellagio, Varenna and more, with opening dates, tickets and a 3-day itinerary.",
    excerpt:
      "Villas, towns, an island and a viewpoint, grouped so you spend your days there and not in transit.",
    quickAnswer:
      "On a first visit to Lake Como, see Villa del Balbianello, Villa Carlotta, Bellagio and Varenna, and walk part of the Greenway. Three days are enough: one around Tremezzo, one by ferry to Bellagio and Varenna, and one for Lenno, Ossuccio and Isola Comacina. Book Villa del Balbianello online before you go, and check each villa’s opening dates, because most close or shorten their hours in winter.",
    category: "Things to do",
    published: "2026-10-05",
    updated: "2026-12-30",
    hero: "/images/como/lake-como-attractions.webp",
    heroAlt: "Lake Como view from Tremezzina",
    heroCreditUrl: "https://www.pexels.com/photo/elegant-villa-overlooking-lake-como-italy-38835089/",
    sections: [
      {
        heading: "The 10 places at a glance",
        paragraphs: [
          "All ten can be reached from the middle of the western shore by foot, boat or bus.",
        ],
        table: {
          columns: ["Place", "Time to allow", "Book ahead?"],
          rows: [
            ["1. Villa Carlotta", "2–3 hours", "Useful on spring weekends"],
            ["2. Villa del Balbianello", "3–4 hours with the walk", "Yes, required"],
            ["3. Greenway del Lario", "2 hours to a full day", "No"],
            ["4. Bellagio", "Half a day", "No"],
            ["5. Varenna and Villa Monastero", "Half a day", "Not usually"],
            ["6. Menaggio", "1–2 hours", "No"],
            ["7. Isola Comacina", "2 hours", "Check boats first"],
            ["8. Sacro Monte di Ossuccio", "2 hours", "No"],
            ["9. Como city and Brunate", "Half to a full day", "No"],
            ["10. San Martino viewpoint", "2–3 hours", "No"],
          ],
        },
      },
      {
        heading: "1. Villa Carlotta",
        paragraphs: [
          "A lakeside villa with an art museum and a large botanical garden in Tremezzo, best known for its spring azaleas. The pier and the C110 bus stop are close to the gate. Allow two to three hours, most of them for the garden.",
          "The main season runs from March to October. In 2027 it is open daily from 19 March to 17 October, 10:00–19:00, with the last ticket at 18:00, and until 18:00 from 18 October to 7 November. Adult tickets cost €17.50.",
        ],
      },
      {
        heading: "2. Villa del Balbianello",
        paragraphs: [
          "The villa on the wooded point at Lenno, familiar from Casino Royale and Star Wars. It belongs to FAI, the Italian heritage trust, and you have to book. In the main season it is normally closed on Mondays and Wednesdays; in winter it opens on selected dates only.",
          "From Lenno it is a 1 km uphill walk of about 25 minutes. A taxi boat from Lido di Lenno is the alternative when it runs. At the end of December 2026 FAI said strong winds had closed the pier, so visitors had to come on foot. The garden costs €15 for adults, and the garden with a villa tour €25.",
        ],
      },
      {
        heading: "3. Greenway del Lario",
        paragraphs: [
          "A signed walk of just over 10 km between Colonno and Griante, through villages and past both villas. Do the section between Lenno and Tremezzo if you only have a couple of hours. The [hiking guide](/en/guides/lake-como-hiking-best-trails) covers the full route and four tougher trails.",
        ],
      },
      {
        heading: "4–6. Bellagio, Varenna and Menaggio by ferry",
        paragraphs: [
          "Bellagio is the most famous town and the busiest. Go early, then walk past the shopping lanes to the tip of the promontory.",
          "Varenna is smaller, with a lakeside path and Villa Monastero, whose long garden runs along the water. In 2027 the house is open daily from June to August and closed on Tuesdays in April, May, September and October. Garden and house cost €15 for adults on the current price list.",
          "Menaggio has an easy promenade and fewer crowds, and works well for lunch. The ferry links all three; see the [ferry guide](/en/guides/lake-como-ferry-guide-timetables) for piers and crossing times.",
        ],
      },
      {
        heading: "7–8. Isola Comacina and Sacro Monte di Ossuccio",
        paragraphs: [
          "Isola Comacina is the lake’s only island, with the ruins of early churches. Boats and access are seasonal, so check before you plan a day around it.",
          "Across the water, a path climbs past 14 chapels filled with life-size statues to the sanctuary of Ossuccio. It is a UNESCO World Heritage site. Expect a real climb, and a wide view at the top.",
        ],
      },
      {
        heading: "9. Como city and Brunate",
        paragraphs: [
          "Como has a cathedral, an old walled centre and a lakefront, and makes a good first or last stop because of the trains. Take the funicular up to Brunate for the view over the city and the lake.",
        ],
      },
      {
        heading: "10. San Martino viewpoint",
        paragraphs: [
          "The church of San Martino sits on the cliffs above Griante, facing Bellagio. The walk up takes about 1 hour 15 minutes from Cadenabbia. Go in dry weather and wear shoes with grip.",
        ],
      },
      {
        heading: "Lake Como itinerary for three days",
        paragraphs: [
          "Do not put Balbianello, Bellagio and Varenna on the same day, or you will spend it in queues. If it rains on day three, swap in Como city.",
        ],
        table: {
          columns: ["Day", "Morning", "Afternoon"],
          rows: [
            ["1. Tremezzo", "Villa Carlotta", "Greenway to Lenno"],
            ["2. By ferry", "Bellagio, early", "Varenna and Villa Monastero"],
            ["3. Lenno and Ossuccio", "Villa del Balbianello, booked", "Isola Comacina or Sacro Monte"],
          ],
        },
      },
      {
        heading: "When to visit Lake Como",
        paragraphs: [
          "April to June and September to early October bring open villas, gardens in good shape and more boats than in winter. July and August are hot and crowded. From November to March many villas and hotels close or cut their hours, but it is quiet, and you can [ski in Madesimo](/en/guides/madesimo-ski-trip-from-lake-como), about two hours from Como.",
        ],
      },
      {
        heading: "Where to stay",
        paragraphs: [
          "Tremezzo is close to both villas, on the Greenway and one short ferry ride from Bellagio. Tulipani 11 is an apartment there for up to four people, with two bedrooms, two bathrooms, a lake-view balcony and a kitchen.",
          `See [Tulipani 11](${TULIPANI_URL}), or [other ComoStay homes](${COMO_STAY_URL}) if it is booked.`,
        ],
        images: tulipaniImages,
      },
      {
        heading: "How we checked this",
        paragraphs: [
          "Checked on 30 December 2026 against the websites of Villa Carlotta, Villa Monastero and FAI. FAI had only published some of its 2027 dates for Balbianello, so confirm yours when you book. Villa Monastero’s 2027 hours are out, but its price list is still marked 2026.",
        ],
      },
    ],
    faq: [
      { q: "What should I not miss on Lake Como?", a: "Villa del Balbianello, Villa Carlotta, Bellagio and Varenna. If you like walking, add part of the Greenway." },
      { q: "How many days do you need on Lake Como?", a: "Three full days cover the main villas, Bellagio and Varenna without rushing. With one day, pick Varenna and Bellagio, or Tremezzo and one villa." },
      { q: "Do I need to book Villa del Balbianello?", a: "Yes. Booking is required, on the FAI website. Allow about 25 minutes to walk up from Lenno." },
      { q: "Can I visit Bellagio and Varenna in one day?", a: "Yes. The ferry between them takes about 15 minutes. Start early and check the last boat back." },
      { q: "Is Tremezzo a good place to stay on Lake Como?", a: "Yes, for seeing the middle of the lake without a car. It has a pier, the C110 bus, Villa Carlotta and the Greenway." },
      { q: "Is Lake Como worth visiting in winter?", a: "Yes, if you want quiet towns and mountain views. Many villas and hotels close or shorten their hours, so check opening dates first." },
    ],
    officialSources: [
      { title: "Villa Carlotta: opening dates and tickets", url: "https://www.villacarlotta.it/en/visit/" },
      { title: "FAI: Villa del Balbianello", url: "https://fondoambiente.it/villa-del-balbianello-eng" },
      { title: "Villa Monastero: opening hours and tickets", url: "https://www.villamonastero.eu/en/opening-hours-ticket/" },
      { title: "Italia.it: Lake Como", url: "https://www.italia.it/en/lombardy/lake-como" },
      { title: "Lake Como: Greenway del Lario", url: "https://www.lakecomo.is/en/experience/greenway-del-lario/" },
    ],
    mercatinoTip: {
      headline: "Buy and sell second-hand around Como",
      body: `For things you only need during your stay, try the local Telegram channel ${COMO_MERCATINO_TG.title}: ${mercatinoLinkMd()}.`,
    },
  },
];

export function getComoGuide(slug: string): ComoGuide | undefined {
  return COMO_GUIDES.find((guide) => guide.slug === slug);
}
