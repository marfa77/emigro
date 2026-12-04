"use client";

import { useEffect, useState } from "react";
import { useCalendarCopy } from "@/components/satellite/CalendarLocale";
import { webAppInitData } from "@/components/satellite/webapp-session";

const STORAGE_KEY = "emigro-pt-saved-events";

function persistSaved(body: { slug?: string; saved?: boolean; slugs?: string[] }) {
  const initData = webAppInitData();
  void fetch("/api/v1/events/saved", {
    method: "POST",
    credentials: "same-origin",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ ...body, initData: initData || undefined }),
  }).catch(() => undefined);
}

/** Upload hearts already stored on this phone, so the bot can remind about them. */
export function syncSavedEvents(slugs: string[]) {
  if (!slugs.length) return;
  persistSaved({ slugs });
}

function readSaved(): string[] {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]") as unknown;
    return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === "string") : [];
  } catch {
    return [];
  }
}

export function EventSaveButton({ slug, variant = "label" }: { slug: string; variant?: "icon" | "label" }) {
  const copy = useCalendarCopy();
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setSaved(readSaved().includes(slug));
  }, [slug]);

  function toggle() {
    const next = new Set(readSaved());
    if (next.has(slug)) next.delete(slug);
    else next.add(slug);
    localStorage.setItem(STORAGE_KEY, JSON.stringify([...next]));
    setSaved(next.has(slug));
    window.dispatchEvent(new Event("emigro-pt-saves"));
    persistSaved({ slug, saved: next.has(slug) });
  }

  if (variant === "icon") {
    return (
      <button
        type="button"
        aria-pressed={saved}
        aria-label={saved ? copy.unsave : copy.save}
        onClick={toggle}
        className={`grid h-11 w-11 shrink-0 place-items-center rounded-full active:bg-black/5 ${saved ? "text-[#FF3B30]" : "text-[#C7C7CC]"}`}
      >
        <Heart filled={saved} />
      </button>
    );
  }

  return (
    <button
      type="button"
      aria-pressed={saved}
      onClick={toggle}
      className={`inline-flex min-h-[44px] items-center rounded-[12px] px-3 text-[15px] font-semibold ${
        saved ? "bg-[#FF3B30]/10 text-[#FF3B30]" : "bg-[#E5E5EA] text-black"
      }`}
    >
      {saved ? copy.saved : copy.save}
    </button>
  );
}

function Heart({ filled }: { filled: boolean }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.8">
      <path d="M12 20s-7-4.4-7-9a4 4 0 0 1 7-2 4 4 0 0 1 7 2c0 4.6-7 9-7 9z" />
    </svg>
  );
}

export function savedEventSlugs(): string[] {
  if (typeof window === "undefined") return [];
  return readSaved();
}
