"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { readAccount, type Account } from "@/components/countries/account";
import { parseMarks, type Marks, type Status } from "@/lib/countries/marks";
import { clearSaved, loadSaved, saveAge, saveSaved, type Saved } from "@/lib/countries/store";
import { applyChanges, dropSent } from "@/lib/countries/sync";

const API = "/api/v1/countries/marks";
const TIMEOUT_MS = 12_000;

/** device: the phone refused to store the edit. offline: stored here, not in the account. expired: Telegram's signature is over a day old. */
export type SaveProblem = { kind: "device"; code: string; status: Status | null } | { kind: "offline" } | { kind: "expired" };

async function request(account: Account, method: string, body?: unknown): Promise<Marks | "expired" | "offline"> {
  const abort = new AbortController();
  const timer = setTimeout(() => abort.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(API, {
      method,
      headers: { ...account.headers, ...(body ? { "content-type": "application/json" } : {}) },
      body: body ? JSON.stringify(body) : undefined,
      signal: abort.signal,
    });
    if (res.status === 401) return "expired";
    if (!res.ok) return "offline";
    return parseMarks(((await res.json()) as { marks?: unknown }).marks);
  } catch {
    return "offline";
  } finally {
    clearTimeout(timer);
  }
}

export function useMarks() {
  const [marks, setMarks] = useState<Marks | null>(null);
  const [problem, setProblem] = useState<SaveProblem | null>(null);
  const saved = useRef<Saved>({ marks: {}, pending: {} });
  const account = useRef<Account | null>(null);
  /** Requests run one at a time, so an old answer never lands on top of a newer edit. */
  const queue = useRef<Promise<unknown>>(Promise.resolve());

  const sync = useCallback(() => {
    const run = async () => {
      const who = account.current;
      if (!who) return;
      const before = loadSaved(null).marks;
      const sent = saved.current.pending;
      const hasBefore = Object.keys(before).length > 0;
      const work = hasBefore || Object.keys(sent).length > 0;
      const answer = work ? await request(who, "POST", { changes: sent, ...(hasBefore ? { merge: before } : {}) }) : await request(who, "GET");
      if (typeof answer === "string") {
        setProblem({ kind: answer });
        return;
      }
      const pending = dropSent(saved.current.pending, sent);
      saved.current = { marks: applyChanges(answer, pending), pending };
      saveSaved(who.id, saved.current);
      if (hasBefore) clearSaved(null);
      setMarks(saved.current.marks);
      setProblem(null);
    };
    queue.current = queue.current.then(run, run);
  }, []);

  useEffect(() => {
    account.current = readAccount();
    const id = account.current?.id ?? null;
    saved.current = loadSaved(id);
    if (id) {
      const { marks: cached, pending } = saved.current;
      saved.current = { marks: applyChanges({ ...loadSaved(null).marks, ...cached }, pending), pending };
    }
    setMarks(saved.current.marks);
    sync();
    const back = () => document.visibilityState === "visible" && sync();
    window.addEventListener("online", back);
    document.addEventListener("visibilitychange", back);
    return () => {
      window.removeEventListener("online", back);
      document.removeEventListener("visibilitychange", back);
    };
  }, [sync]);

  const edit = useCallback(
    (code: string, status: Status | null) => {
      const change = { [code]: status };
      const id = account.current?.id ?? null;
      const next: Saved = {
        marks: applyChanges(saved.current.marks, change),
        pending: id ? { ...saved.current.pending, ...change } : {},
      };
      if (!saveSaved(id, next)) {
        setProblem({ kind: "device", code, status });
        return;
      }
      saved.current = next;
      setMarks(next.marks);
      setProblem((p) => (p?.kind === "device" ? null : p));
      sync();
    },
    [sync]
  );

  const retry = useCallback(() => {
    if (problem?.kind === "device") edit(problem.code, problem.status);
    else sync();
  }, [edit, problem, sync]);

  /** False when the account could not be cleared; then nothing on the phone changes either. */
  const wipe = useCallback(async (): Promise<boolean> => {
    const run = async () => {
      const who = account.current;
      if (who && typeof (await request(who, "DELETE")) === "string") return false;
      clearSaved(null);
      clearSaved(who?.id ?? null);
      saveAge("");
      saved.current = { marks: {}, pending: {} };
      setMarks({});
      setProblem(null);
      return true;
    };
    const result = queue.current.then(run, run);
    queue.current = result;
    return result;
  }, []);

  /** True once every edit has reached the account. */
  const flush = useCallback(async (): Promise<boolean> => {
    sync();
    await queue.current;
    return Object.keys(saved.current.pending).length === 0;
  }, [sync]);

  return { marks, problem, edit, retry, wipe, flush };
}
