"use client";

import { useEffect, useState } from "react";
import { api } from "@/components/countries/account";
import { CountryPicker } from "@/components/countries/CountryPicker";
import { useCopy, useLang } from "@/components/countries/lang";
import type { CardLink } from "@/components/countries/ShareResult";
import { BUTTON, CheckRow, TaskNote } from "@/components/countries/ui";
import { useTask } from "@/components/countries/useTask";
import type { ShareKind } from "@/lib/countries/card";
import { COUNTRIES } from "@/lib/countries/list";
import { countVisited, isCounted, type Marks } from "@/lib/countries/marks";
import { roundYears, travelPace } from "@/lib/countries/pace";
import { loadAge } from "@/lib/countries/store";

type Props = {
  kind: ShareKind;
  marks: Marks;
  /** The person came here from the pace sheet to put it on the card. */
  withPace: boolean;
  flush: () => Promise<boolean>;
  onPace: () => void;
  onMade: (link: CardLink, picked: string[]) => void;
};

const codesWhere = (fits: (code: string) => boolean) => COUNTRIES.map((c) => c.code).filter(fits);

/** What goes on the card. */
export function ShareForm({ kind, marks, withPace, flush, onPace, onMade }: Props) {
  const copy = useCopy();
  const lang = useLang();
  const { busy, note, run } = useTask();
  const [linkOn, setLinkOn] = useState(false);
  const [showName, setShowName] = useState(false);
  const [showLived, setShowLived] = useState(true);
  const [showPace, setShowPace] = useState(withPace);
  const [picked, setPicked] = useState(() => (kind === "plan" ? codesWhere((code) => marks[code] === "want") : []));
  const [first, setFirst] = useState(() => new Set(codesWhere((code) => (kind === "year" ? isCounted(marks[code]) : marks[code] === "want"))));
  const [yearsLeft] = useState(() => {
    const exact = travelPace(countVisited(marks), Number(loadAge()))?.yearsLeft;
    return kind === "map" && exact ? roundYears(exact) : null;
  });
  const picks = kind !== "map";
  const hasLived = kind === "map" && Object.values(marks).includes("lived");

  // The card made last time is the starting point.
  useEffect(() => {
    let open = true;
    void api<Record<ShareKind, CardLink | null>>(`share?lang=${lang}`).then((links) => {
      const link = typeof links === "number" ? null : links[kind];
      if (!open || !link) return;
      setLinkOn(true);
      setShowName(link.showName);
      setShowPace((on) => on || link.showPace);
      setShowLived(link.showLived);
      const codes = link.codes;
      if (codes) {
        setPicked(codes);
        setFirst((on) => new Set([...on, ...codes]));
      }
    });
    return () => {
      open = false;
    };
  }, [kind, lang]);

  const make = () =>
    run(async () => {
      // The card is drawn from the account, so the last taps have to be there first.
      if (kind === "map" && !(await flush())) return copy.shareFailed;
      const answer = await api<{ link: CardLink }>(`share?lang=${lang}`, "POST", {
        kind,
        showName,
        ...(picks && { codes: picked }),
        ...(hasLived && { showLived }),
        ...(showPace && yearsLeft && { yearsLeft }),
      });
      if (typeof answer === "number") return answer === 401 ? copy.pendingCloud : copy.shareFailed;
      onMade(answer.link, picked);
    });

  const turnOff = () =>
    run(async () => {
      if (typeof (await api("share", "DELETE", { kind })) === "number") return copy.shareFailed;
      setLinkOn(false);
      return copy.linkOff;
    });

  return (
    <>
      {picks && <CountryPicker picked={picked} first={first} onPick={setPicked} />}
      <CheckRow checked={showName} onChange={setShowName} className="mt-3">
        {copy.showName}
      </CheckRow>
      {hasLived && (
        <CheckRow checked={showLived} onChange={setShowLived}>
          {copy.showLived}
        </CheckRow>
      )}
      {yearsLeft && (
        <CheckRow checked={showPace} onChange={setShowPace}>
          {copy.showPace(yearsLeft)}
        </CheckRow>
      )}
      {kind === "map" && !yearsLeft && (
        <button type="button" onClick={onPace} className="min-h-12 text-left text-[17px] font-bold text-azulejo-600">
          {copy.addPace}
        </button>
      )}
      <TaskNote>{note}</TaskNote>
      <button type="button" disabled={busy || (picks && !picked.length)} onClick={make} className={`${BUTTON} mt-3 bg-azulejo-600 text-white`}>
        {busy ? copy.making : picks ? copy.makePickedCard(picked.length) : copy.makeCard}
      </button>
      {linkOn && (
        <button type="button" disabled={busy} onClick={turnOff} className="mt-2 min-h-11 w-full text-base font-medium text-red-700">
          {copy.turnOff}
        </button>
      )}
    </>
  );
}
