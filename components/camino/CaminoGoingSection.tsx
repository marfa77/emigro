"use client";

import { GoingBlock } from "@/components/satellite/GoingBlock";
import { CalendarLocaleProvider } from "@/components/satellite/CalendarLocale";
import { CAMINO_COMMUNITY_GOING_SLUG } from "@/lib/camino/community";

export function CaminoGoingSection() {
  return (
    <CalendarLocaleProvider lang="ru">
      <div className="mt-4 rounded-2xl border border-stone-200 bg-white p-4 sm:p-5">
        <GoingBlock slug={CAMINO_COMMUNITY_GOING_SLUG} />
      </div>
    </CalendarLocaleProvider>
  );
}