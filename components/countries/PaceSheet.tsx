"use client";

import { useCopy } from "@/components/countries/lang";
import { useState } from "react";
import { BottomSheet } from "@/components/countries/BottomSheet";
import { roundYears, travelPace } from "@/lib/countries/pace";
import { loadAge, saveAge } from "@/lib/countries/store";

/** The age never leaves the phone. */
export function PaceSheet({ visited, onShare, onClose }: { visited: number; onShare: () => void; onClose: () => void }) {
  const copy = useCopy();
  const [age, setAge] = useState(loadAge);
  const pace = age ? travelPace(visited, Number(age)) : null;

  const type = (value: string) => {
    const digits = value.replace(/\D/g, "").slice(0, 3);
    setAge(digits);
    saveAge(digits);
  };

  return (
    <BottomSheet title={copy.paceTitle} onClose={onClose}>
      <label className="mt-4 flex min-h-12 items-center justify-between gap-4 text-[17px] font-medium">
        {copy.paceAge}
        <input
          inputMode="numeric"
          autoComplete="off"
          value={age}
          onChange={(e) => type(e.target.value)}
          className="min-h-12 w-24 rounded-lg bg-azulejo-100 px-3 text-center text-[20px] font-bold focus:outline focus:outline-2 focus:outline-azulejo-600"
        />
      </label>
      <p className="text-base">{copy.paceAgeWhy}</p>
      <div aria-live="polite" className="min-h-[190px] pt-5">
        {pace &&
          (pace.yearsLeft ? (
            <>
              <p className="text-[68px] font-extrabold leading-[0.9] tracking-[-0.03em] text-azulejo-600">{pace.yearsLeft}</p>
              <p className="mt-2 text-xl font-bold leading-snug">{copy.paceLeft(pace.yearsLeft, pace.finish)}</p>
              <p className="mt-3 text-base">{copy.paceFaster(pace.oneMore)}</p>
              <button type="button" onClick={onShare} className="mt-5 min-h-12 w-full rounded-xl bg-azulejo-600 px-4 text-[17px] font-bold text-white">
                {copy.paceShare}
              </button>
              <p className="mt-2 text-base">{copy.paceShareWhy(roundYears(pace.yearsLeft))}</p>
            </>
          ) : (
            <p className="text-xl font-bold">{copy.paceDone}</p>
          ))}
      </div>
    </BottomSheet>
  );
}
