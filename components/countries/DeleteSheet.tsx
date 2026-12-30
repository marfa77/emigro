"use client";

import { useState } from "react";
import { useCopy } from "@/components/countries/lang";
import { BottomSheet } from "@/components/countries/BottomSheet";

export function DeleteSheet({ onDelete, onClose }: { onDelete: () => Promise<boolean>; onClose: () => void }) {
  const copy = useCopy();
  const [state, setState] = useState<"ask" | "working" | "failed">("ask");

  const run = async () => {
    setState("working");
    if (await onDelete()) onClose();
    else setState("failed");
  };

  return (
    <BottomSheet title={copy.deleteTitle} onClose={onClose}>
      <p className="mt-3 text-base">{copy.deleteText}</p>
      {state === "failed" && (
        <p role="alert" className="mt-3 text-base font-bold text-red-700">
          {copy.deleteFailed}
        </p>
      )}
      <button
        type="button"
        disabled={state === "working"}
        onClick={run}
        className="mt-5 min-h-12 w-full rounded-xl bg-red-700 px-4 text-[17px] font-bold text-white disabled:opacity-60"
      >
        {state === "working" ? copy.deleting : copy.deleteData}
      </button>
    </BottomSheet>
  );
}
