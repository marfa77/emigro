"use client";

import { useState } from "react";
import { readAccount } from "@/components/countries/account";
import { BottomSheet } from "@/components/countries/BottomSheet";
import { useCopy } from "@/components/countries/lang";
import { ShareForm } from "@/components/countries/ShareForm";
import { ShareResult, type CardLink } from "@/components/countries/ShareResult";
import { BUTTON } from "@/components/countries/ui";
import { isFestive, planYear, recapYear, type ShareKind } from "@/lib/countries/card";
import type { Copy } from "@/lib/countries/copy";
import type { Marks } from "@/lib/countries/marks";

type Props = {
  kind: ShareKind;
  marks: Marks;
  /** Countries picked for the year that may be missing on the map. */
  onVisited: (codes: string[]) => void;
  /** After the year comes the plan. */
  onNext: () => void;
  withPace: boolean;
  flush: () => Promise<boolean>;
  onPace: () => void;
  onClose: () => void;
};

function heading(kind: ShareKind, copy: Copy): [title: string, what: string] {
  if (kind === "map") return [copy.shareMap, copy.shareMapWhat];
  if (kind === "year") return [copy.yearTitle(recapYear()), copy.yearWhat];
  return isFestive() ? [copy.letterTitle(planYear()), copy.letterWhat] : [copy.planTitle(planYear()), copy.planWhat];
}

export function ShareSheet({ kind, onVisited, onNext, onClose, ...form }: Props) {
  const copy = useCopy();
  const [signedIn] = useState(() => Boolean(readAccount()));
  const [link, setLink] = useState<CardLink | null>(null);
  const [title, what] = heading(kind, copy);

  const made = (card: CardLink, picked: string[]) => {
    setLink(card);
    if (kind === "year") onVisited(picked);
  };

  return (
    <BottomSheet title={title} onClose={onClose}>
      {!signedIn ? (
        <>
          <p className="mt-3 text-base">{copy.shareSignIn}</p>
          <a href={copy.botLink} className={`${BUTTON} mt-5 flex items-center justify-center bg-azulejo-600 text-white`}>
            {copy.openTelegram}
          </a>
        </>
      ) : link ? (
        <ShareResult kind={kind} link={link} onNext={onNext} />
      ) : (
        <>
          <p className="mt-2 text-base">{what}</p>
          <ShareForm kind={kind} onMade={made} {...form} />
        </>
      )}
    </BottomSheet>
  );
}
