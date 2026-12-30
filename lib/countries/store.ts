import { parseMarks, type Marks } from "@/lib/countries/marks";
import { parseChanges, type Changes } from "@/lib/countries/sync";

const KEY = "emigro-countries-v1";

/** Marks on this device. pending holds edits the account has not confirmed yet. */
export type Saved = { marks: Marks; pending: Changes };

/** One phone can hold several Telegram accounts, so each has its own copy. Without an account it is the plain key. */
const keyFor = (account: string | null) => (account ? `${KEY}:${account}` : KEY);

export function loadSaved(account: string | null): Saved {
  try {
    const raw = JSON.parse(localStorage.getItem(keyFor(account)) || "{}") as { marks?: unknown; pending?: unknown };
    return { marks: parseMarks(raw.marks), pending: parseChanges(raw.pending) ?? {} };
  } catch {
    return { marks: {}, pending: {} };
  }
}

/** False when the phone refuses to store (private mode, no space). */
export function saveSaved(account: string | null, saved: Saved): boolean {
  try {
    localStorage.setItem(keyFor(account), JSON.stringify(saved));
    return true;
  } catch {
    return false;
  }
}

export function clearSaved(account: string | null): void {
  try {
    localStorage.removeItem(keyFor(account));
  } catch {
    /* nothing was stored */
  }
}

const AGE_KEY = "emigro-countries-age";

export function loadAge(): string {
  try {
    return localStorage.getItem(AGE_KEY) ?? "";
  } catch {
    return "";
  }
}

export function saveAge(age: string): void {
  try {
    if (age) localStorage.setItem(AGE_KEY, age);
    else localStorage.removeItem(AGE_KEY);
  } catch {
    /* asked again next time */
  }
}
