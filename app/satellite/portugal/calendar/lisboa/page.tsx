import type { Metadata } from "next";
import { PortugalCalendarPage, calendarMetadata } from "@/components/satellite/PortugalCalendarPage";

export const revalidate = 300;

type CalendarSearchParams = { when?: string; tag?: string; theme?: string; city?: string; place?: string };

/** Filtered views (?tag=, ?when=, …) duplicate the base calendar: noindex,follow, canonical stays on the base URL. */
export async function generateMetadata({
  searchParams,
}: {
  searchParams?: CalendarSearchParams;
}): Promise<Metadata> {
  const meta = await calendarMetadata("lisboa");
  const filtered = Object.values(searchParams ?? {}).some((value) => value !== undefined && value !== "");
  return filtered ? { ...meta, robots: { index: false, follow: true } } : meta;
}

export default function Page({
  searchParams,
}: {
  searchParams?: CalendarSearchParams;
}) {
  return <PortugalCalendarPage place="lisboa" searchParams={searchParams} />;
}
