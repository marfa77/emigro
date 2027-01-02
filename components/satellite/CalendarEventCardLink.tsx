"use client";

import type { ReactNode } from "react";
import type { EventCardTarget } from "@/lib/events/calendar-card-link";
import { preferHardEventNavigation } from "@/lib/events/calendar-card-link";

const FOCUS =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-azulejo-600";

/** Full-page navigation: reliable in Threads / Instagram / Telegram webviews. */
export function CalendarEventCardLink({
  target,
  className = "",
  children,
}: {
  target: EventCardTarget;
  className?: string;
  children: ReactNode;
}) {
  const hard = typeof navigator !== "undefined" && preferHardEventNavigation(navigator.userAgent);
  const classes = `${className} ${FOCUS}`.trim();

  if (target.external) {
    return (
      <a href={target.href} target="_blank" rel="noopener noreferrer" className={classes}>
        {children}
      </a>
    );
  }

  return (
    <a
      href={target.href}
      className={classes}
      onClick={
        hard
          ? (event) => {
              if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
              event.preventDefault();
              window.location.assign(target.href);
            }
          : undefined
      }
    >
      {children}
    </a>
  );
}