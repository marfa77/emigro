import { formatEventWhen, venueName, type CalendarEvent } from "@/lib/events/calendar-types";

type InviteEvent = {
  slug: string;
  title: string;
  start_at: string;
  end_at: string | null;
  location: string;
  city: string | null;
  price_label: string | null;
  image_url?: string | null;
  cover_url?: string | null;
};

function esc(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

export function eventInviteLine(event: InviteEvent): string {
  const when = formatEventWhen(event.start_at, event.end_at);
  const where = venueName(event as CalendarEvent);
  const price = event.price_label ? ` · ${event.price_label}` : "";
  return [when, where].filter(Boolean).join(" · ") + price;
}

/** @emigro_ebot — calendar login widget domain is www.emigro.online. */
export const EMIGRO_EVENTS_BOT_USERNAME = "emigro_ebot";

const EVENT_BOT = EMIGRO_EVENTS_BOT_USERNAME;

/** Opens @emigro_ebot on this event. A friend should not land on the public site. */
export function eventBotLink(slug: string): string {
  const param = slug.replace(/[^a-z0-9-]/g, "").slice(0, 64);
  return `https://t.me/${EVENT_BOT}?start=${param}`;
}

/** Plain text for the system share sheet and t.me/share. The link is added separately. */
export function eventInviteText(event: InviteEvent): string {
  return [`Пойдём вместе?`, event.title, eventInviteLine(event)].filter(Boolean).join("\n");
}

/** HTML card Telegram shows in the chat the friend is picked from. */
export function eventInviteHtml(event: InviteEvent, pageUrl: string): string {
  return ["Пойдём вместе?", "", `<b>${esc(event.title)}</b>`, esc(eventInviteLine(event)), "", pageUrl].join("\n");
}

function shareablePhoto(url: string | null): url is string {
  return !!url && /^https:\/\//i.test(url) && /\.(jpe?g|png|gif)(?:$|\?)/i.test(url);
}

/** Inline result for savePreparedInlineMessage. One card, sent to a person or a group. */
export function eventInviteResult(event: InviteEvent, pageUrl: string): Record<string, unknown> {
  const id = event.slug.replace(/[^A-Za-z0-9_-]/g, "").slice(0, 64) || "event";
  const reply_markup = { inline_keyboard: [[{ text: "Открыть событие", url: pageUrl }]] };
  const photo = shareablePhoto(event.image_url || event.cover_url || null);
  if (photo) {
    return {
      type: "photo",
      id,
      photo_url: photo,
      thumbnail_url: photo,
      caption: eventInviteHtml(event, pageUrl).slice(0, 1024),
      parse_mode: "HTML",
      reply_markup,
    };
  }
  return {
    type: "article",
    id,
    title: event.title.slice(0, 120),
    description: eventInviteLine(event).slice(0, 255),
    input_message_content: {
      message_text: eventInviteHtml(event, pageUrl),
      parse_mode: "HTML",
      link_preview_options: { url: pageUrl, prefer_large_media: true },
    },
    reply_markup,
  };
}
