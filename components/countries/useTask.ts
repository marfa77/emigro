"use client";

import { useState } from "react";

/** One thing at a time: buttons wait while it runs, then the note says how it went. */
export function useTask() {
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");
  const run = async (work: () => Promise<string | void>) => {
    setBusy(true);
    setNote("");
    setNote((await work()) ?? "");
    setBusy(false);
  };
  return { busy, note, setNote, run };
}
