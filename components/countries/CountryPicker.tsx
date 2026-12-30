"use client";

import { useState } from "react";
import { useCopy, useLang } from "@/components/countries/lang";
import { CheckRow } from "@/components/countries/ui";
import { countryFlag, countryName, searchCountries } from "@/lib/countries/list";

/** `first` are the likely answers. They stay on top while the boxes are being ticked. */
export function CountryPicker({ picked, first, onPick }: { picked: string[]; first: ReadonlySet<string>; onPick: (codes: string[]) => void }) {
  const copy = useCopy();
  const lang = useLang();
  const [query, setQuery] = useState("");
  const rows = searchCountries(query, undefined, lang).sort((a, b) => Number(first.has(b.code)) - Number(first.has(a.code)));

  return (
    <>
      <input
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={copy.search}
        aria-label={copy.search}
        className="mt-4 w-full rounded-lg bg-azulejo-100 px-4 py-3 text-base placeholder:text-azulejo-700 focus:outline focus:outline-2 focus:outline-azulejo-600"
      />
      <ul className="mt-1 h-[34dvh] overflow-y-auto overscroll-contain">
        {rows.map((c) => (
          <li key={c.code} className="border-b border-azulejo-100">
            <CheckRow checked={picked.includes(c.code)} onChange={(on) => onPick(on ? [...picked, c.code] : picked.filter((code) => code !== c.code))}>
              <span>
                <span aria-hidden className="mr-3">
                  {countryFlag(c.code)}
                </span>
                {countryName(c.code, lang)}
              </span>
            </CheckRow>
          </li>
        ))}
      </ul>
    </>
  );
}
