import Link from "next/link";
import type { ReadMoreFirstScreenLink } from "@/lib/hub/read-more-first-screen";

type Props = {
  links: ReadMoreFirstScreenLink[];
  className?: string;
  /** Tighter list — fits in hero above the fold on mobile. */
  compact?: boolean;
  /** Render on dark HeroShell gradient. */
  onHero?: boolean;
};

/** Compact above-the-fold guide links — server-rendered, no client JS. */
export function ReadMoreFirstScreen({ links, className = "", compact = false, onHero = false }: Props) {
  if (links.length === 0) return null;

  const shell = onHero
    ? "border-white/25 bg-white/10 shadow-none"
    : "border-slate-200 bg-white shadow-sm";
  const label = onHero ? "text-corridor-100" : "text-slate-500";
  const title = onHero ? "text-white" : "text-corridor-800";
  const hint = onHero ? "text-corridor-100/85" : "text-slate-600";

  return (
    <nav
      className={`rounded-xl border px-4 py-3 sm:px-5 ${compact ? "py-3" : "py-4"} ${shell} ${className}`}
      aria-label="Читайте дальше"
    >
      <p className={`text-xs font-semibold uppercase tracking-wide ${label}`}>Читайте дальше</p>
      <ul className={`mt-2 flex flex-col ${compact ? "gap-1.5" : "mt-3 gap-2.5"}`}>
        {links.map((item) => (
          <li key={item.href}>
            <Link href={item.href} className={`group block leading-snug ${compact ? "text-xs" : "text-sm"}`}>
              <span className={`font-medium group-hover:underline ${title}`}>{item.title}</span>
              {!compact && item.hint ? (
                <span className={`mt-0.5 block text-xs leading-relaxed ${hint}`}>{item.hint}</span>
              ) : null}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}