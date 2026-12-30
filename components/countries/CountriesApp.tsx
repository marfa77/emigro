"use client";

import dynamic from "next/dynamic";
import { useEffect, useMemo, useRef, useState } from "react";
import type { MapRegion } from "@/components/countries/CountriesMap";
import { DeleteSheet } from "@/components/countries/DeleteSheet";
import { PaceSheet } from "@/components/countries/PaceSheet";
import { ShareSheet, type ShareKind } from "@/components/countries/ShareSheet";
import { StatusSheet } from "@/components/countries/StatusSheet";
import { api, friendToken } from "@/components/countries/account";
import { telegramApp } from "@/components/countries/telegram";
import { useMarks } from "@/components/countries/useMarks";
import { COPY } from "@/lib/countries/copy";
import { COUNTRY_BY_CODE, REGIONS, searchCountries } from "@/lib/countries/list";
import { isFestive, nameList, planYear, type PublicCard } from "@/lib/countries/card";
import { countContinents, countVisited, isCounted, tapMark } from "@/lib/countries/marks";

// The map is large, so it loads after the count and the list are already usable.
const CountriesMap = dynamic(() => import("@/components/countries/CountriesMap"), { ssr: false });

const TABS: MapRegion[] = ["World", ...REGIONS];
const PROBLEM = { device: COPY.saveFailed, offline: COPY.offline, expired: COPY.expired };

function prepareTelegram() {
  const app = telegramApp();
  if (!app) return;
  app.ready?.();
  app.expand?.();
  if (app.isVersionAtLeast?.("6.9")) app.setHeaderColor?.("#1D4E9E");
  // Otherwise dragging the map down closes the app.
  if (app.isVersionAtLeast?.("7.7")) app.disableVerticalSwipes?.();
}

export function CountriesApp() {
  const { marks, problem, edit, retry, wipe, flush } = useMarks();
  const [region, setRegion] = useState<MapRegion>("World");
  const [query, setQuery] = useState("");
  const [choosing, setChoosing] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [sharing, setSharing] = useState<ShareKind | null>(null);
  const [pacing, setPacing] = useState(false);
  const [withPace, setWithPace] = useState(false);
  const [friend, setFriend] = useState<PublicCard | null>(null);
  const list = useRef<HTMLDivElement>(null);

  useEffect(() => {
    prepareTelegram();
    const token = friendToken();
    if (token) void api<{ card: PublicCard }>(`card/${token}`).then((answer) => typeof answer !== "number" && setFriend(answer.card));
  }, []);

  useEffect(() => {
    list.current?.scrollTo({ top: 0 });
  }, [region, query]);

  const rows = useMemo(() => searchCountries(query, region === "World" ? undefined : region), [query, region]);
  const shown = marks ?? {};
  const total = countVisited(shown);
  const year = planYear();

  const tap = (code: string) => {
    if (!marks) return;
    const result = tapMark(marks, code);
    if ("choose" in result) setChoosing(result.choose);
    else edit(code, result.marks[code] ?? null);
  };

  const country = choosing ? COUNTRY_BY_CODE.get(choosing) : undefined;

  return (
    <main className="satellite-main mx-auto flex h-dvh max-w-[480px] flex-col overflow-hidden bg-azulejo-600 text-white">
      <header className="px-5 pt-[calc(1rem+var(--tg-safe-area-inset-top,0px)+var(--tg-content-safe-area-inset-top,0px))]">
        <h1 className="sr-only">{COPY.title}</h1>
        <div className="flex min-h-[68px] items-end gap-3" aria-live="polite">
          {marks &&
            (total ? (
              <>
                <span className="text-[68px] font-extrabold leading-[0.9] tracking-[-0.03em] tabular-nums">{total}</span>
                <span className="pb-0.5 text-lg font-medium leading-snug">
                  {COPY.countries(total)}
                  <br />
                  {COPY.continents(countContinents(shown))}
                </span>
              </>
            ) : (
              <span className="text-[30px] font-extrabold leading-[1.05] tracking-[-0.02em]">
                {COPY.empty}
              </span>
            ))}
        </div>
      </header>

      <div className="mt-3 h-[34%] min-h-[180px] shrink-0">
        <CountriesMap marks={shown} region={region} onTap={tap} onRegion={setRegion} />
      </div>

      <div role="group" aria-label={COPY.regionsLabel} className="flex shrink-0 gap-1 overflow-x-auto px-3 [scrollbar-width:none]">
        {TABS.map((tab) => (
          <button
            key={tab}
            type="button"
            aria-pressed={region === tab}
            onClick={() => setRegion(tab)}
            className={`min-h-11 shrink-0 border-b-[3px] px-2 text-[15px] focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white ${
              region === tab ? "border-white font-bold" : "border-transparent font-medium"
            }`}
          >
            {COPY.region[tab]}
          </button>
        ))}
      </div>

      <section className="flex min-h-0 flex-1 flex-col bg-white text-azulejo-900">
        {problem && (
          <div role="alert" className="flex items-center justify-between gap-3 bg-eletrico-300 px-5 py-2 text-base">
            <span className="py-2">{PROBLEM[problem.kind]}</span>
            {problem.kind !== "expired" && (
              <button type="button" onClick={retry} className="min-h-11 shrink-0 font-bold underline">
                {COPY.retry}
              </button>
            )}
          </div>
        )}
        {friend && (
          <p className="bg-azulejo-100 px-5 py-3 text-base font-medium">
            {friend.kind === "map"
              ? COPY.friendMap(friend.name, friend.countries.length, friend.countries.filter((code) => isCounted(shown[code])).length)
              : COPY.friendPlan(friend.name, friend.year, nameList(friend.countries, 5))}
          </p>
        )}
        <div className="px-5 pt-4">
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={COPY.search}
            aria-label={COPY.search}
            autoComplete="off"
            className="w-full rounded-lg bg-azulejo-100 px-4 py-3 text-base text-azulejo-900 placeholder:text-azulejo-700 focus:outline focus:outline-2 focus:outline-azulejo-600"
          />
        </div>
        <div ref={list} className="mt-1 min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-4">
          {total > 0 && !query && (
            <button type="button" onClick={() => setPacing(true)} className="min-h-[52px] w-full text-left text-[17px] font-bold text-azulejo-600">
              {COPY.pace}
            </button>
          )}
          <ul>
            {rows.map((c) => {
              const status = shown[c.code];
              return (
                <li key={c.code} className="border-b border-azulejo-100">
                  <button
                    type="button"
                    disabled={!marks}
                    onClick={() => setChoosing(c.code)}
                    className="flex min-h-[52px] w-full items-center justify-between gap-4 text-left text-[17px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-azulejo-600"
                  >
                    <span className="font-medium">{c.name}</span>
                    <span className={status ? "shrink-0 font-bold" : "shrink-0 text-granite-700"}>{status ? COPY.status[status] : COPY.add}</span>
                  </button>
                </li>
              );
            })}
          </ul>
          {!rows.length && (
            <p className="py-5 text-base">
              {region !== "World" && searchCountries(query).length ? (
                <>
                  {COPY.noMatchHere}{" "}
                  <button type="button" onClick={() => setRegion("World")} className="min-h-11 font-bold text-azulejo-600 underline">
                    {COPY.searchWorld}
                  </button>
                </>
              ) : (
                COPY.noMatch
              )}
            </p>
          )}
          {Object.keys(shown).length > 0 && !query && (
            <button type="button" onClick={() => setDeleting(true)} className="mt-4 min-h-11 text-base font-medium text-red-700">
              {COPY.deleteData}
            </button>
          )}
        </div>
        <div className="flex shrink-0 gap-2 border-t border-azulejo-100 px-5 pb-[calc(0.75rem+var(--tg-safe-area-inset-bottom,env(safe-area-inset-bottom)))] pt-3">
          {total > 0 && (
            <button type="button" onClick={() => setSharing("map")} className="min-h-12 flex-1 rounded-xl bg-azulejo-600 px-3 text-[17px] font-bold text-white">
              {COPY.share}
            </button>
          )}
          <button
            type="button"
            disabled={!marks}
            onClick={() => setSharing("plan")}
            className="min-h-12 flex-1 rounded-xl bg-eletrico-300 px-3 text-[17px] font-bold text-azulejo-900"
          >
            {isFestive() ? COPY.letter : COPY.plan(year)}
          </button>
        </div>
      </section>

      {sharing && (
        <ShareSheet
          kind={sharing}
          marks={shown}
          year={year}
          withPace={withPace}
          flush={flush}
          onPace={() => {
            setSharing(null);
            setPacing(true);
          }}
          onClose={() => {
            setSharing(null);
            setWithPace(false);
          }}
        />
      )}
      {pacing && <PaceSheet
          visited={total}
          onShare={() => {
            setPacing(false);
            setWithPace(true);
            setSharing("map");
          }}
          onClose={() => setPacing(false)} />}

      {deleting && <DeleteSheet onDelete={wipe} onClose={() => setDeleting(false)} />}

      {country && (
        <StatusSheet
          key={country.code}
          country={country}
          current={shown[country.code]}
          onClose={() => setChoosing(null)}
          onPick={(status) => {
            edit(country.code, status);
            setChoosing(null);
          }}
        />
      )}
    </main>
  );
}
