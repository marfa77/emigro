import { COUNTRY_BY_CODE } from "@/lib/countries/list";

export const STATUSES = ["been", "lived", "want", "through"] as const;
export type Status = (typeof STATUSES)[number];
export type Marks = Record<string, Status>;

/** «Passed through» and «Want to go» are shown on the map but never counted. */
export function isCounted(status?: Status): boolean {
  return status === "been" || status === "lived";
}

function visitedCodes(marks: Marks): string[] {
  return Object.keys(marks).filter((code) => isCounted(marks[code]));
}

export function countVisited(marks: Marks): number {
  return visitedCodes(marks).length;
}

export function countContinents(marks: Marks): number {
  return new Set(visitedCodes(marks).map((code) => COUNTRY_BY_CODE.get(code)?.region)).size;
}

export function setMark(marks: Marks, code: string, status: Status | null): Marks {
  const next = { ...marks };
  if (status) next[code] = status;
  else delete next[code];
  return next;
}

/** A map tap toggles Been. Any other status was chosen on purpose, so the person picks what to do. */
export function tapMark(marks: Marks, code: string): { marks: Marks } | { choose: string } {
  const current = marks[code];
  if (current && current !== "been") return { choose: code };
  return { marks: setMark(marks, code, current ? null : "been") };
}

/** Saved marks may be damaged or from another version. Keep what is valid. */
export function parseMarks(raw: unknown): Marks {
  const marks: Marks = {};
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return marks;
  for (const [code, status] of Object.entries(raw)) {
    if (COUNTRY_BY_CODE.has(code) && STATUSES.includes(status as Status)) marks[code] = status as Status;
  }
  return marks;
}

export function compareMarks(a: Marks, b: Marks): { both: string[]; onlyA: string[]; onlyB: string[] } {
  const mine = visitedCodes(a);
  const theirs = visitedCodes(b);
  return {
    both: mine.filter((code) => theirs.includes(code)),
    onlyA: mine.filter((code) => !theirs.includes(code)),
    onlyB: theirs.filter((code) => !mine.includes(code)),
  };
}
