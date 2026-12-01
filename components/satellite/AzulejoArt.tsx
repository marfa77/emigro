/**
 * Tile pattern for events that came without a photo. The motif is picked from the slug,
 * so the same event always gets the same tile and a list never shows two identical gaps.
 */

const INK: Record<string, string> = {
  hike: "#2F6B4F",
  night: "#3D2F7A",
  food: "#9A5B12",
  sport: "#A24A12",
  music: "#7A2468",
  theatre: "#8E2430",
  cinema: "#3B424C",
  social: "#0E6A7A",
  talk: "#1D4E9E",
};

function hash(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function Motif({ variant, ink }: { variant: number; ink: string }) {
  if (variant === 0) {
    return (
      <>
        <circle cx="0" cy="0" r="14" fill={ink} />
        <circle cx="40" cy="0" r="14" fill={ink} />
        <circle cx="0" cy="40" r="14" fill={ink} />
        <circle cx="40" cy="40" r="14" fill={ink} />
        <path d="M20 8 L32 20 L20 32 L8 20 Z" fill="none" stroke={ink} strokeWidth="2.5" />
        <circle cx="20" cy="20" r="3" fill={ink} />
      </>
    );
  }
  if (variant === 1) {
    return (
      <>
        <path d="M0 20 Q10 10 20 20 T40 20" fill="none" stroke={ink} strokeWidth="3" />
        <path d="M20 0 Q30 10 20 20 T20 40" fill="none" stroke={ink} strokeWidth="3" />
        <rect x="16" y="16" width="8" height="8" transform="rotate(45 20 20)" fill={ink} />
      </>
    );
  }
  if (variant === 2) {
    return (
      <>
        <path d="M0 0 H20 A20 20 0 0 1 0 20 Z" fill={ink} />
        <path d="M40 40 H20 A20 20 0 0 1 40 20 Z" fill={ink} />
        <circle cx="30" cy="10" r="5" fill="none" stroke={ink} strokeWidth="2.5" />
        <circle cx="10" cy="30" r="5" fill="none" stroke={ink} strokeWidth="2.5" />
      </>
    );
  }
  return (
    <>
      <path d="M20 2 C26 12 28 14 38 20 C28 26 26 28 20 38 C14 28 12 26 2 20 C12 14 14 12 20 2 Z" fill={ink} />
      <circle cx="20" cy="20" r="4" fill="#fff" />
      <path d="M0 0 L6 0 L0 6 Z M40 0 L34 0 L40 6 Z M0 40 L6 40 L0 34 Z M40 40 L34 40 L40 34 Z" fill={ink} />
    </>
  );
}

export function AzulejoArt({ seed, kind, className = "", span = 120 }: { seed: string; kind: string; className?: string; span?: number }) {
  const h = hash(seed);
  const variant = h % 4;
  const ink = INK[kind] || "#1D4E9E";
  const id = `az-${h.toString(36)}`;
  return (
    <svg className={className} viewBox={`0 0 ${span} ${span}`} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <pattern id={id} width="40" height="40" patternUnits="userSpaceOnUse" patternTransform={`rotate(${(h >> 3) % 2 ? 0 : 45})`}>
          <rect width="40" height="40" fill="#F7F9FD" />
          <Motif variant={variant} ink={ink} />
        </pattern>
      </defs>
      <rect width={span} height={span} fill={`url(#${id})`} opacity="0.8" />
    </svg>
  );
}

/** Photo when the organiser gave one, a tile otherwise. */
export function EventPicture({
  src,
  seed,
  kind,
  className = "",
  span,
}: {
  src: string | null;
  seed: string;
  kind: string;
  className?: string;
  span?: number;
}) {
  if (src) {
    // Organiser photos come from many hosts; they do not go through the image optimizer.
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt="" loading="lazy" decoding="async" className={`object-cover ${className}`} />;
  }
  return <AzulejoArt seed={seed} kind={kind} className={className} span={span} />;
}
