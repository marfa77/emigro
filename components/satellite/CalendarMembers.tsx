"use client";

import { useCalendarCopy } from "@/components/satellite/CalendarLocale";
import type { CalendarMember } from "@/lib/events/members";

function Avatar({ person }: { person: CalendarMember }) {
  const inner = person.photo ? (
    // Telegram serves avatars from its own CDN.
    // eslint-disable-next-line @next/next/no-img-element
    <img src={person.photo} alt="" loading="lazy" className="h-full w-full object-cover" />
  ) : (
    <span className="grid h-full w-full place-items-center bg-azulejo-100 text-sm font-semibold text-azulejo-700">
      {person.name.trim().slice(0, 1).toUpperCase()}
    </span>
  );
  const ring = "block h-9 w-9 shrink-0 overflow-hidden rounded-full ring-2 ring-white";
  return person.username ? (
    <a href={`https://t.me/${person.username}`} title={person.name} className={`${ring} focus-visible:outline focus-visible:outline-2 focus-visible:outline-azulejo-600`}>
      {inner}
    </a>
  ) : (
    <span title={person.name} className={ring}>
      {inner}
    </span>
  );
}

/** Telegram members of the calendar: first faces, total count, a way in. */
export function CalendarMembers({
  count,
  people,
  joinHref,
  inApp = false,
}: {
  count: number;
  people: CalendarMember[];
  joinHref: string;
  /** Opened from the bot. /start already identified the person, so there is no website login. */
  inApp?: boolean;
}) {
  const copy = useCalendarCopy();
  return (
    <section aria-label="Участники календаря" className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-2">
      {people.length ? (
        <div className="flex -space-x-2">
          {people.map((person, index) => (
            <Avatar key={`${person.username || person.name}-${index}`} person={person} />
          ))}
        </div>
      ) : null}
      <p className="text-[15px] text-granite-700">
        {count ? (
          <>
            <span className="font-semibold text-granite-900">{count}</span> {count === 1 ? copy.peopleOne : copy.peopleMany} {copy.membersIn}
          </>
        ) : (
          copy.membersEmpty
        )}
        {inApp ? null : (
          <>
            {" "}
            <a href={joinHref} className="font-medium text-azulejo-600 underline underline-offset-2 hover:text-azulejo-700">
              Войти через Telegram
            </a>
          </>
        )}
      </p>
    </section>
  );
}
