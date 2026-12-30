"use client";

import { useState } from "react";
import { BottomSheet } from "@/components/countries/BottomSheet";
import { COPY } from "@/lib/countries/copy";

export function DeleteSheet({ onDelete, onClose }: { onDelete: () => Promise<boolean>; onClose: () => void }) {
  const [state, setState] = useState<"ask" | "working" | "failed">("ask");

  const run = async () => {
    setState("working");
    if (await onDelete()) onClose();
    else setState("failed");
  };

  return (
    <BottomSheet title={COPY.deleteTitle} onClose={onClose}>
      <p className="mt-3 text-base">{COPY.deleteText}</p>
      {state === "failed" && (
        <p role="alert" className="mt-3 text-base font-bold text-red-700">
          {COPY.deleteFailed}
        </p>
      )}
      <button
        type="button"
        disabled={state === "working"}
        onClick={run}
        className="mt-5 min-h-12 w-full rounded-xl bg-red-700 px-4 text-[17px] font-bold text-white disabled:opacity-60"
      >
        {state === "working" ? COPY.deleting : COPY.deleteData}
      </button>
    </BottomSheet>
  );
}
