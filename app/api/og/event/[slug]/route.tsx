import { ImageResponse } from "next/og";
import { getPortugalEvent } from "@/lib/events/portugal-calendar";
import { formatClock, venueName } from "@/lib/events/calendar-types";
import { googleFontTtf } from "@/lib/brand/google-font";

export const runtime = "nodejs";
export const revalidate = 3600;

const W = 1200;
const H = 630;
const COBALT = "#1D4E9E";
const INK = "#0F2A57";
const TRAM = "#F5C542";
const PHOTO_W = 520;

/** Organiser photo as a data URL, or null if it is slow, huge or not an image. */
async function photoDataUrl(src: string | null | undefined): Promise<string | null> {
  if (!src) return null;
  try {
    const res = await fetch(src, { signal: AbortSignal.timeout(4000) });
    const type = res.headers.get("content-type") || "";
    if (!res.ok || !/^image\/(jpeg|png|webp|gif)/.test(type)) return null;
    const buf = Buffer.from(await res.arrayBuffer());
    if (buf.length > 8_000_000) return null;
    // The renderer cannot draw progressive JPEG (Meetup, Eventbrite); re-encode as baseline at card size.
    const sharp = (await import("sharp")).default;
    const out = await sharp(buf).resize(PHOTO_W, H, { fit: "cover" }).jpeg({ quality: 82, progressive: false }).toBuffer();
    return `data:image/jpeg;base64,${out.toString("base64")}`;
  } catch {
    return null;
  }
}

function clip(text: string, max: number): string {
  return text.length > max ? `${text.slice(0, max - 1).replace(/\s+\S*$/, "")}…` : text;
}

export async function GET(_request: Request, { params }: { params: { slug: string } }) {
  const event = await getPortugalEvent(params.slug);
  const date = event ? new Date(event.start_at) : new Date();
  const fmt = (options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("ru-RU", { timeZone: "Europe/Lisbon", ...options }).format(date);
  const day = fmt({ day: "numeric" });
  const month = fmt({ day: "numeric", month: "long" }).replace(/^\d+\s*/, "");
  const weekday = fmt({ weekday: "long" });
  const clock = event ? formatClock(event.start_at, event.end_at)?.split("–")[0] : null;
  const title = clip(event?.title || "Календарь Порту", 86);
  const venue = event ? clip(venueName(event), 60) : "Встречи, лекции и вечера для русскоязычных";
  const free = !!event?.price_label && /бесплатно|free|grátis|gratuito/i.test(event.price_label);
  const photo = await photoDataUrl(event?.image_url || event?.cover_url);
  const titleSize = photo ? (title.length > 52 ? 40 : title.length > 30 ? 48 : 56) : title.length > 60 ? 50 : title.length > 36 ? 58 : 66;

  const glyphs = `${title}${venue}${day}${month}${weekday}${clock || ""}Пойдём вместе?Календарь Портуemigroбесплатно0123456789:.,–—«»()`;
  const [display, body, bodyBold] = await Promise.all([
    googleFontTtf("Unbounded", 700, glyphs),
    googleFontTtf("Onest", 500, glyphs),
    googleFontTtf("Onest", 700, glyphs),
  ]);
  const fonts = [
    display && { name: "Unbounded", data: display, weight: 700 as const, style: "normal" as const },
    body && { name: "Onest", data: body, weight: 500 as const, style: "normal" as const },
    bodyBold && { name: "Onest", data: bodyBold, weight: 700 as const, style: "normal" as const },
  ].filter(Boolean) as Array<{ name: string; data: ArrayBuffer; weight: 500 | 700; style: "normal" }>;

  return new ImageResponse(
    (
      <div style={{ width: W, height: H, display: "flex", position: "relative", background: photo ? INK : COBALT, fontFamily: "Onest" }}>
        {photo ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={photo} alt="" width={PHOTO_W} height={H} style={{ position: "absolute", top: 0, left: W - PHOTO_W, width: PHOTO_W, height: H, objectFit: "cover" }} />
            <div
              style={{
                position: "absolute",
                top: 0,
                left: W - PHOTO_W,
                width: 220,
                height: H,
                display: "flex",
                background: "linear-gradient(90deg, rgba(15,42,87,1) 0%, rgba(15,42,87,0) 100%)",
              }}
            />
          </>
        ) : (
          <>
            <div
              style={{
                position: "absolute",
                top: 0,
                left: 0,
                width: W,
                height: H,
                display: "flex",
                background: `linear-gradient(135deg, ${COBALT} 0%, ${INK} 100%)`,
              }}
            />
            <div
              style={{
                position: "absolute",
                right: -40,
                top: -120,
                fontFamily: "Unbounded",
                fontSize: 620,
                lineHeight: 1,
                color: "rgba(255,255,255,0.07)",
                display: "flex",
              }}
            >
              {day}
            </div>
          </>
        )}
        <div style={{ position: "relative", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "52px 60px", width: W, height: H }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14, color: "rgba(255,255,255,0.85)", fontSize: 26, fontWeight: 700 }}>
            <div style={{ width: 14, height: 14, borderRadius: 7, background: TRAM, display: "flex" }} />
            Календарь Порту
            <span style={{ color: "rgba(255,255,255,0.5)", fontWeight: 500 }}>emigro</span>
          </div>

          <div style={{ display: "flex", flexDirection: "column", maxWidth: photo ? W - PHOTO_W - 60 : 1000 }}>
            <div style={{ display: "flex", alignItems: "flex-end", gap: 22 }}>
              <div style={{ fontFamily: "Unbounded", fontSize: 128, lineHeight: 0.9, color: TRAM, display: "flex" }}>{day}</div>
              <div style={{ display: "flex", flexDirection: "column", color: "#fff", paddingBottom: 6 }}>
                <div style={{ fontSize: 34, fontWeight: 700, display: "flex" }}>{month}</div>
                <div style={{ fontSize: 28, color: "rgba(255,255,255,0.75)", display: "flex" }}>
                  {weekday}
                  {clock ? `, ${clock}` : ""}
                </div>
              </div>
            </div>
            <div style={{ marginTop: 30, fontFamily: "Unbounded", fontSize: titleSize, lineHeight: 1.08, color: "#fff", display: "flex" }}>{title}</div>
            <div style={{ marginTop: 18, fontSize: 28, color: "rgba(255,255,255,0.78)", display: "flex" }}>{venue}</div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <div style={{ display: "flex", background: TRAM, color: INK, fontSize: 30, fontWeight: 700, padding: "14px 30px", borderRadius: 999 }}>Пойдём вместе?</div>
            {free ? (
              <div style={{ display: "flex", border: "2px solid rgba(255,255,255,0.6)", color: "#fff", fontSize: 26, fontWeight: 700, padding: "12px 24px", borderRadius: 999 }}>
                бесплатно
              </div>
            ) : null}
          </div>
        </div>
      </div>
    ),
    {
      width: W,
      height: H,
      fonts: fonts.length ? fonts : undefined,
      headers: { "cache-control": "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800" },
    }
  );
}
