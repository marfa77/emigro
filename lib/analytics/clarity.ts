const DEFAULT_CLARITY_PROJECT_ID = "zwm0155hho";

/** Microsoft Clarity project id — https://clarity.microsoft.com */
export function clarityProjectId(): string | null {
  const raw =
    process.env.NEXT_PUBLIC_CLARITY_PROJECT_ID?.trim() ??
    DEFAULT_CLARITY_PROJECT_ID;
  if (!raw) return null;
  return raw;
}