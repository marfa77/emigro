"use client";

import { GoingBlock } from "@/components/satellite/GoingBlock";
import { CalendarLocaleProvider } from "@/components/satellite/CalendarLocale";
import { CAMINO_COMMUNITY_GOING_SLUG } from "@/lib/camino/community";
import type { CaminoHubLocale } from "@/lib/camino/types";

type Props = {
  locale?: CaminoHubLocale;
};

/** UI locale only — signups always use {@link CAMINO_COMMUNITY_GOING_SLUG} in `event_going`. */
export function CaminoGoingSection({ locale = "ru" }: Props) {
  return (
    <CalendarLocaleProvider lang={locale === "en" ? "en" : "ru"}>
      <GoingBlock slug={CAMINO_COMMUNITY_GOING_SLUG} />
    </CalendarLocaleProvider>
  );
}
