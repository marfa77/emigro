"use client";

import { Search, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";

type Props = {
  query: string;
  onQueryChange: (query: string) => void;
};

export const GUIDE_SEARCH_INPUT_ID = "poisk";

/** Search box of the guides catalogue. Results update while typing. */
export function GuideSearchForm({ query, onQueryChange }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [value, setValue] = useState(query);

  useEffect(() => {
    setValue((current) => (current.trim() === query ? current : query));
  }, [query]);

  // The header search icon leads to /ru/guides#poisk.
  useEffect(() => {
    const focusFromHash = () => {
      if (window.location.hash === `#${GUIDE_SEARCH_INPUT_ID}`) inputRef.current?.focus();
    };
    focusFromHash();
    window.addEventListener("hashchange", focusFromHash);
    return () => window.removeEventListener("hashchange", focusFromHash);
  }, []);

  function change(next: string) {
    setValue(next);
    onQueryChange(next.trim());
  }

  return (
    <form
      role="search"
      action="/ru/guides"
      method="get"
      className="relative mt-8"
      onSubmit={(event) => {
        event.preventDefault();
        onQueryChange(value.trim());
        inputRef.current?.blur();
      }}
    >
      <label htmlFor={GUIDE_SEARCH_INPUT_ID} className="sr-only">
        Поиск по гайдам
      </label>
      <Search className="pointer-events-none absolute left-5 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" aria-hidden="true" />
      <input
        ref={inputRef}
        id={GUIDE_SEARCH_INPUT_ID}
        name="q"
        type="text"
        inputMode="search"
        enterKeyHint="search"
        autoComplete="off"
        value={value}
        onChange={(event) => change(event.target.value)}
        placeholder="Например: камино, аренда, NIF"
        className="h-14 w-full scroll-mt-28 rounded-2xl border border-slate-300 bg-white pl-14 pr-14 text-base text-slate-900 shadow-sm placeholder:text-slate-500 focus:border-corridor-500 focus:outline-none focus:ring-2 focus:ring-corridor-200"
      />
      {value ? (
        <button
          type="button"
          onClick={() => {
            change("");
            inputRef.current?.focus();
          }}
          className="absolute right-2 top-1/2 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 hover:text-slate-900"
          aria-label="Очистить поиск"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      ) : null}
    </form>
  );
}
