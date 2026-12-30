"use client";

import { useCopy, useLang } from "@/components/countries/lang";
import { countryFlag, countryName } from "@/lib/countries/list";
import type { Status } from "@/lib/countries/marks";

/** Names the country just tapped on the map and takes a wrong tap back. */
export function TappedCountry({ code, status, onUndo }: { code: string; status?: Status; onUndo: () => void }) {
  const copy = useCopy();
  const lang = useLang();
  return (
    <div className="pointer-events-auto flex max-w-full items-center gap-3 rounded-lg bg-white pl-4 text-azulejo-900">
      <span className="py-2 text-base leading-tight">
        <span aria-hidden className="mr-2">
          {countryFlag(code)}
        </span>
        <b>{countryName(code, lang)}</b> {status ? copy.status[status] : copy.removed}
      </span>
      <button type="button" onClick={onUndo} className="min-h-11 shrink-0 px-4 text-base font-bold text-azulejo-600">
        {copy.undo}
      </button>
    </div>
  );
}
