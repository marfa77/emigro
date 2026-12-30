export type CaminoHubLocale = "ru" | "en";

export type CaminoPhoto = {
  src: string;
  alt: string;
  credit: string;
  creditHref: string;
};

export type CaminoDay = {
  day: number;
  date: string;
  from: string;
  to: string;
  /** Kilometres on foot, boats excluded. Same figures as the guide's day table. */
  walkKm: number;
  distance: string;
  note: string;
  photo?: CaminoPhoto;
};