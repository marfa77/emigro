"use client";

import { GoingBlock } from "@/components/satellite/GoingBlock";
import { CalendarLocaleProvider } from "@/components/satellite/CalendarLocale";
import { CAMINO_COMMUNITY_GOING_SLUG } from "@/lib/camino/community";

export function CaminoGoingSection() {
  return (
    <CalendarLocaleProvider lang="ru">
      <GoingBlock slug={CAMINO_COMMUNITY_GOING_SLUG} />
    </CalendarLocaleProvider>
  );
}
