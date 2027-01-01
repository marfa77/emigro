export const pexelsPhotoUrl = (id: number) =>
  `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=2400`;

/** Pexels License — https://www.pexels.com/license/ */
export const PEXELS_HERO: Record<
  string,
  { photoId: number; subject: string; photographer: string; sourceUrl: string }
> = {
  AU: {
    photoId: 2434267,
    photographer: "Tiff Ng",
    subject: "Sydney Opera House and harbour",
    sourceUrl: "https://www.pexels.com/photo/sydney-opera-house-2434267/",
  },
  BA: {
    photoId: 7910529,
    photographer: "abdullah çadırcı",
    subject: "Stari Most, Mostar",
    sourceUrl: "https://www.pexels.com/photo/the-famous-bridge-in-the-town-of-mostar-7910529/",
  },
  BY: {
    photoId: 13086995,
    photographer: "Sarazh Izmailov",
    subject: "Mir Castle, Belarus",
    sourceUrl: "https://www.pexels.com/photo/mir-castle-in-belarus-13086995/",
  },
  DO: {
    photoId: 21299440,
    photographer: "Saúl Sigüenza",
    subject: "Zona Colonial, Santo Domingo",
    sourceUrl: "https://www.pexels.com/photo/zona-colonial-santo-domingo-21299440/",
  },
  LU: {
    photoId: 38633942,
    photographer: "Stephan Leuzinger",
    subject: "Luxembourg City Old Town",
    sourceUrl: "https://www.pexels.com/photo/scenic-view-of-luxembourg-city-old-town-in-summer-38633942/",
  },
  MD: {
    photoId: 16928303,
    photographer: "Liviu Gorincioi",
    subject: "Old Orhei, Moldova",
    sourceUrl: "https://www.pexels.com/photo/old-orhei-in-moldavia-16928303/",
  },
  MC: {
    photoId: 29038681,
    photographer: "Balázs Gábor",
    subject: "Monaco harbor",
    sourceUrl: "https://www.pexels.com/photo/scenic-monaco-harbor-with-luxurious-yachts-and-cityscape-29038681/",
  },
  RO: {
    photoId: 19487462,
    photographer: "Paul Bill",
    subject: "Bran Castle, Romania",
    sourceUrl: "https://www.pexels.com/photo/bran-castle-in-romania-19487462/",
  },
  SM: {
    photoId: 32092747,
    photographer: "Ivanna Lebediuk",
    subject: "Guaita Castle, San Marino",
    sourceUrl: "https://www.pexels.com/photo/san-marino-s-guaita-castle-on-mountainous-hill-32092747/",
  },
  XK: {
    photoId: 34061705,
    photographer: "Muhammed Fatih Beki",
    subject: "Prizren, Kosovo",
    sourceUrl: "https://www.pexels.com/photo/scenic-view-of-prizren-with-stone-bridge-and-mosque-34061705/",
  },
};