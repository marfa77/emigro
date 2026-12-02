import Link from "next/link";
import { MobileSwipeHint } from "@/components/layout/MobileSwipeHint";
import {
  collectHashtagCounts,
  featuredHashtagsForCountry,
  hashtagLabel,
  normalizeHashtag,
} from "@/lib/community-notes/hashtags";
import type { CommunityNote } from "@/lib/community-notes/types";
import type { SatelliteCountryKey } from "@/lib/community-notes/seed";
import { satelliteHubPath, satelliteTagPath } from "@/lib/satellite/paths";
import { layoutContain, mobileScrollRow, tapTarget } from "@/lib/ui/mobile";

function resolveCountryKey(notes: CommunityNote[], explicit?: SatelliteCountryKey): SatelliteCountryKey {
  if (explicit) return explicit;
  const key = notes[0]?.country_key;
  if (key === "spain" || key === "italy" || key === "thailand") return key;
  return "portugal";
}

function accentClasses(countryKey: SatelliteCountryKey) {
  if (countryKey === "spain") {
    return {
      active: "bg-amber-700 text-white",
      idle: "bg-slate-100 text-slate-700 hover:bg-amber-50 hover:text-amber-900",
      tag: "bg-amber-50 text-amber-900 hover:bg-amber-100",
    };
  }
  if (countryKey === "italy") {
    return {
      active: "bg-emerald-700 text-white",
      idle: "bg-slate-100 text-slate-700 hover:bg-emerald-50 hover:text-emerald-900",
      tag: "bg-emerald-50 text-emerald-900 hover:bg-emerald-100",
    };
  }
  if (countryKey === "thailand") {
    return {
      active: "bg-indigo-800 text-white",
      idle: "bg-slate-100 text-slate-700 hover:bg-indigo-50 hover:text-indigo-950",
      tag: "bg-indigo-50 text-indigo-950 hover:bg-indigo-100",
    };
  }
  return {
    active: "bg-teal-700 text-white",
    idle: "bg-slate-100 text-slate-700 hover:bg-teal-50 hover:text-teal-800",
    tag: "bg-teal-50 text-teal-800 hover:bg-teal-100",
  };
}

export function HashtagNav({
  notes,
  activeTag,
  countryKey,
}: {
  notes: CommunityNote[];
  activeTag?: string | null;
  countryKey?: SatelliteCountryKey;
}) {
  const resolvedCountry = resolveCountryKey(notes, countryKey);
  const accent = accentClasses(resolvedCountry);
  const counts = collectHashtagCounts(notes);
  const active = activeTag ? normalizeHashtag(activeTag) : null;
  const featured = featuredHashtagsForCountry(resolvedCountry);

  // Keep kind rubrics (новости / лайфхак / совет) visible even when the backlog is thin.
  const alwaysVisible = new Set(["новости", "лайфхак", "совет"]);
  const tags = featured.filter(
    (t) => (counts.get(t) ?? 0) > 0 || active === t || alwaysVisible.has(t)
  );
  const featuredSet = new Set<string>(featured);
  const extraTags = Array.from(counts.entries())
    .filter(([t]) => !featuredSet.has(t))
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([t]) => t);

  const allTags = Array.from(new Set([...tags, ...extraTags]));

  if (allTags.length === 0 && !active) return null;

  const chipClass = (isActive: boolean) =>
    `inline-flex shrink-0 items-center ${tapTarget} rounded-full px-3 py-2 text-sm font-medium transition ${
      isActive ? accent.active : accent.idle
    }`;

  return (
    <nav id="topic-navigation" className={`mt-8 ${layoutContain}`} aria-label="Хэштеги">
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Навигация</p>
      <div className={`mt-3 ${mobileScrollRow}`}>
        <Link href={satelliteHubPath(resolvedCountry)} className={chipClass(!active)}>
          Все
        </Link>
        {allTags.map((tag) => {
          const isActive = active === tag;
          const count = counts.get(tag) ?? 0;
          return (
            <Link key={tag} href={satelliteTagPath(tag, resolvedCountry)} className={chipClass(isActive)}>
              #{hashtagLabel(tag)}
              {count > 0 && <span className="ml-1 opacity-70">({count})</span>}
            </Link>
          );
        })}
      </div>
      <MobileSwipeHint>Свайп влево — остальные теги</MobileSwipeHint>
    </nav>
  );
}

export function NoteHashtags({
  tags: rawTags,
  className = "",
  countryKey = "portugal",
  allowed,
  limit,
}: {
  tags: string[];
  className?: string;
  countryKey?: SatelliteCountryKey;
  /** Only link tags whose page lists more than this note (normalized keys). */
  allowed?: ReadonlySet<string>;
  limit?: number;
}) {
  const unique = Array.from(new Set(rawTags.map(normalizeHashtag)));
  const filtered = allowed ? unique.filter((tag) => allowed.has(tag)) : unique;
  const tags = limit ? filtered.slice(0, limit) : filtered;
  if (!tags.length) return null;
  const accent = accentClasses(countryKey);
  return (
    <div className={`flex flex-wrap gap-2 ${className}`}>
      {tags.map((tag) => (
        <Link
          key={tag}
          href={satelliteTagPath(tag, countryKey)}
          className={`rounded-full px-2.5 py-1 text-xs font-medium ${accent.tag}`}
        >
          #{hashtagLabel(tag)}
        </Link>
      ))}
    </div>
  );
}

export function ContentKindBadge({ kind }: { kind: CommunityNote["content_kind"] }) {
  const labels: Record<CommunityNote["content_kind"], string> = {
    news: "📰 Новость",
    lifehack: "⚡ Лайфхак",
    tip: "💡 Совет",
    guide: "📋 Гайд",
    qa: "❓ Q&A",
  };
  return (
    <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
      {labels[kind]}
    </span>
  );
}
