"use client";

import { CalendarEventCardLink } from "@/components/satellite/CalendarEventCardLink";
import { EventPicture } from "@/components/satellite/EventPicture";
import { resolvePortugalEventCardTarget } from "@/lib/events/calendar-card-link";
import type { PlannerEvent } from "@/lib/events/calendar-intents";

export function CalendarSameDayCard({
  event,
  allDayLabel,
}: {
  event: PlannerEvent;
  allDayLabel: string;
}) {
  const target = resolvePortugalEventCardTarget(event.slug, event.sourceUrl);
  const body = (
    <>
      <EventPicture src={event.photo} className="mb-3 aspect-[16/10] w-full rounded-2xl bg-granite-100" />
      <p className="text-[15px] font-semibold tabular-nums text-azulejo-600">{event.start || allDayLabel}</p>
      <p className="mt-0.5 text-[17px] font-semibold leading-snug">{event.title}</p>
      {event.place ? (
        <p className="cal-event-muted mt-1 line-clamp-1 text-[15px] text-granite-500">{event.place}</p>
      ) : null}
    </>
  );

  if (!target) {
    return <li className="cal-event-row text-granite-900">{body}</li>;
  }

  return (
    <li className="cal-event-row">
      <CalendarEventCardLink target={target} className="group block text-granite-900 transition-colors hover:text-azulejo-700">
        {body}
      </CalendarEventCardLink>
    </li>
  );
}