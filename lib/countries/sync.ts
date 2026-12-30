import { COUNTRY_BY_CODE } from "@/lib/countries/list";
import { STATUSES, type Marks, type Status } from "@/lib/countries/marks";

/** Edits by country. null removes the mark. */
export type Changes = Record<string, Status | null>;

export function applyChanges(marks: Marks, changes: Changes): Marks {
  const next = { ...marks };
  for (const [code, status] of Object.entries(changes)) {
    if (status) next[code] = status;
    else delete next[code];
  }
  return next;
}

/** null when anything in it is not a known country and status. */
export function parseChanges(raw: unknown): Changes | null {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const changes: Changes = {};
  for (const [code, status] of Object.entries(raw)) {
    if (!COUNTRY_BY_CODE.has(code)) return null;
    if (status !== null && !STATUSES.includes(status as Status)) return null;
    changes[code] = status as Status | null;
  }
  return changes;
}

/** Removes what the server has confirmed, but keeps a country edited again in the meantime. */
export function dropSent(pending: Changes, sent: Changes): Changes {
  return Object.fromEntries(Object.entries(pending).filter(([code, status]) => !(code in sent) || sent[code] !== status));
}
