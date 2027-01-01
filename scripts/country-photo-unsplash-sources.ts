/**
 * Direct Unsplash CDN URLs (Unsplash License) for heroes where Commons rate-limits bite.
 * Source pages are https://unsplash.com/photos/{id}
 */
export const UNSPLASH_HERO: Record<
  string,
  { downloadUrl: string; subject: string; photographer: string; unsplashId: string }
> = {
  CN: {
    unsplashId: "cY4Q7n79x-Q",
    photographer: "Hanny Naibaho",
    subject: "Great Wall of China",
    downloadUrl: "https://images.unsplash.com/photo-1508804185872-d7badad00f7d?w=2400&q=85",
  },
  KR: {
    unsplashId: "AQk3WZUek_Q",
    photographer: "Mathew Schwartz",
    subject: "Gyeongbokgung area, Seoul",
    downloadUrl: "https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=2400&q=85",
  },
  VA: {
    unsplashId: "nvZBO6_BjFs",
    photographer: "Robert Lukeman",
    subject: "St Peter's Basilica, Vatican",
    downloadUrl: "https://images.unsplash.com/photo-1552832230-c0197dd311b5?w=2400&q=85",
  },
  VN: {
    unsplashId: "dYsh-ZSqr4g",
    photographer: "Tran Mau Tri Tam",
    subject: "Ha Long Bay",
    downloadUrl: "https://images.unsplash.com/photo-1528127269322-539801943592?w=2400&q=85",
  },
  TH: {
    unsplashId: "w6YsYN-JH0Y",
    photographer: "Will Truettner",
    subject: "Wat Arun temple, Bangkok",
    downloadUrl: "https://images.unsplash.com/photo-1528181304800-259b08848526?w=2400&q=85",
  },
  AE: {
    unsplashId: "kB6zmSsB5Jg",
    photographer: "Zoltan Tasi",
    subject: "Burj Khalifa skyline, Dubai",
    downloadUrl: "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=2400&q=85",
  },
};