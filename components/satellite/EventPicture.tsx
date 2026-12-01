import type { CalendarEvent } from "@/lib/events/calendar-types";

/** Organiser photo: image_url from the collectors, cover_url for site-only rows. */
export function eventPhoto(event: Pick<CalendarEvent, "image_url" | "cover_url">): string | null {
  return event.image_url || event.cover_url || null;
}

/** Renders nothing when the organiser gave no photo; callers lay out without it. */
export function EventPicture({ src, className = "" }: { src: string | null; className?: string }) {
  if (!src) return null;
  // Organiser photos come from many hosts; they do not go through the image optimizer.
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt="" loading="lazy" decoding="async" className={`object-cover ${className}`} />;
}
