"use client";

import { useEffect, useState } from "react";
import { api, readAccount } from "@/components/countries/account";
import { BottomSheet } from "@/components/countries/BottomSheet";
import { telegramApp } from "@/components/countries/telegram";
import { isFestive } from "@/lib/countries/card";
import { COPY } from "@/lib/countries/copy";
import { COUNTRIES, searchCountries } from "@/lib/countries/list";
import { countVisited, type Marks } from "@/lib/countries/marks";
import { roundYears, travelPace } from "@/lib/countries/pace";
import { loadAge } from "@/lib/countries/store";
import { telegramShareUrl } from "@/lib/telegram/public-url";

export type ShareKind = "map" | "plan";
type Link = { url: string; text: string; showName: boolean; showPace: boolean; story: string; wide: string; codes?: string[]; year?: number };

const button = "min-h-12 w-full rounded-xl px-4 text-[17px] font-bold disabled:opacity-60";
const local = (url: string) => {
  const { pathname, search } = new URL(url);
  return pathname + search;
};

type Props = {
  kind: ShareKind;
  marks: Marks;
  year: number;
  /** The person came here from the pace sheet to put it on the card. */
  withPace: boolean;
  flush: () => Promise<boolean>;
  onPace: () => void;
  onClose: () => void;
};

export function ShareSheet({ kind, marks, year, withPace, flush, onPace, onClose }: Props) {
  const [signedIn] = useState(() => Boolean(readAccount()));
  const [active, setActive] = useState<Link | null>(null);
  const [card, setCard] = useState<Link | null>(null);
  const [showName, setShowName] = useState(false);
  const [showPace, setShowPace] = useState(withPace);
  const [yearsLeft] = useState(() => {
    const exact = travelPace(countVisited(marks), Number(loadAge()))?.yearsLeft;
    return kind === "map" && exact ? roundYears(exact) : null;
  });
  const [picked, setPicked] = useState<string[]>(() => COUNTRIES.filter((c) => marks[c.code] === "want").map((c) => c.code));
  const [query, setQuery] = useState("");
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");
  const [canShare, setCanShare] = useState(false);

  useEffect(() => {
    setCanShare(typeof navigator.share === "function");
    if (!signedIn) return;
    let open = true;
    void api<Record<ShareKind, Link | null>>("share").then((links) => {
      const link = typeof links === "number" ? null : links[kind];
      if (!open || !link) return;
      setActive(link);
      setShowName(link.showName);
      setShowPace((on) => on || link.showPace);
      if (link.codes) setPicked(link.codes);
    });
    return () => {
      open = false;
    };
  }, [kind, signedIn]);

  const title = kind === "map" ? COPY.shareMap : isFestive() ? COPY.letterTitle(year) : COPY.planTitle(year);

  const during = async (work: () => Promise<string | void>) => {
    setBusy(true);
    setNote("");
    setNote((await work()) ?? "");
    setBusy(false);
  };

  const make = () =>
    during(async () => {
      // The card is drawn from the account, so the last taps have to be there first.
      if (kind === "map" && !(await flush())) return COPY.shareFailed;
      const answer = await api<{ link: Link }>("share", "POST", { kind, showName, ...(kind === "plan" ? { codes: picked } : {}), ...(showPace && yearsLeft ? { yearsLeft } : {}) });
      if (typeof answer === "number") return answer === 401 ? COPY.expired : COPY.shareFailed;
      setCard(answer.link);
      setActive(answer.link);
    });

  const turnOff = () =>
    during(async () => {
      if (typeof (await api("share", "DELETE", { kind })) === "number") return COPY.shareFailed;
      setCard(null);
      setActive(null);
      return COPY.linkOff;
    });

  const send = (link: Link) =>
    during(async () => {
      const app = telegramApp("8.0");
      const ready = app?.shareMessage ? await api<{ id: string }>("share/message", "POST", { kind }) : 0;
      if (typeof ready !== "number") {
        app!.shareMessage!(ready.id);
        return;
      }
      const url = telegramShareUrl({ url: link.url, text: link.text });
      const any = telegramApp();
      if (any?.openTelegramLink) any.openTelegramLink(url);
      else window.open(url, "_blank", "noopener");
    });

  const copy = async (link: Link) => {
    try {
      await navigator.clipboard.writeText(link.url);
      return true;
    } catch {
      return false;
    }
  };

  const story = (link: Link) =>
    during(async () => {
      const copied = await copy(link);
      const app = telegramApp("7.8")!;
      // Only Premium accounts may put a link on a story.
      const premium = app.initDataUnsafe?.user?.is_premium;
      app.shareToStory?.(link.story, { text: `${link.text} ${link.url}`.slice(0, 200), ...(premium ? { widget_link: { url: link.url, name: COPY.makeMap } } : {}) });
      return copied ? COPY.copied : undefined;
    });

  const save = (link: Link) => {
    const app = telegramApp("8.0");
    const url = `${link.story}&download=1`;
    if (app?.downloadFile) app.downloadFile({ url, file_name: `my-${kind}.jpg` });
    else {
      const a = document.createElement("a");
      a.href = local(url);
      a.download = `my-${kind}.jpg`;
      a.click();
    }
  };

  const problem = note && (
    <p role="status" className="mt-3 text-base font-bold">
      {note}
    </p>
  );

  if (!signedIn)
    return (
      <BottomSheet title={title} onClose={onClose}>
        <p className="mt-3 text-base">{COPY.shareSignIn}</p>
        <a href={COPY.botLink} className={`${button} mt-5 flex items-center justify-center bg-azulejo-600 text-white`}>
          {COPY.openTelegram}
        </a>
      </BottomSheet>
    );

  if (card)
    return (
      <BottomSheet title={title} onClose={onClose}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={local(card.story)} alt={card.text} width={1080} height={1920} className="mx-auto mt-4 h-[38dvh] w-auto bg-azulejo-100" />
        {problem}
        <button type="button" disabled={busy} onClick={() => send(card)} className={`${button} mt-4 bg-azulejo-600 text-white`}>
          {COPY.send}
        </button>
        <div className="mt-2 grid grid-cols-2 gap-2">
          {telegramApp("7.8") && (
            <button type="button" disabled={busy} onClick={() => story(card)} className={`${button} bg-azulejo-100`}>
              {COPY.story}
            </button>
          )}
          {canShare && (
            <button type="button" onClick={() => void navigator.share({ text: card.text, url: card.url }).catch(() => undefined)} className={`${button} bg-azulejo-100`}>
              {COPY.otherApps}
            </button>
          )}
          <button type="button" onClick={() => save(card)} className={`${button} bg-azulejo-100`}>
            {COPY.savePicture}
          </button>
          <button type="button" onClick={() => during(async () => ((await copy(card)) ? COPY.copied : card.url))} className={`${button} bg-azulejo-100`}>
            {COPY.copyLink}
          </button>
        </div>
      </BottomSheet>
    );

  return (
    <BottomSheet title={title} onClose={onClose}>
      <p className="mt-2 text-base">{kind === "map" ? COPY.shareMapWhat : isFestive() ? COPY.letterWhat : COPY.planWhat}</p>
      {kind === "plan" && (
        <>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={COPY.search}
            aria-label={COPY.search}
            className="mt-4 w-full rounded-lg bg-azulejo-100 px-4 py-3 text-base placeholder:text-azulejo-700 focus:outline focus:outline-2 focus:outline-azulejo-600"
          />
          <ul className="mt-1 h-[34dvh] overflow-y-auto overscroll-contain">
            {/* What is already on the plan or the wish list comes first. */}
            {[...searchCountries(query)]
              .sort((a, b) => Number(marks[b.code] === "want") - Number(marks[a.code] === "want"))
              .map((c) => (
                <li key={c.code} className="border-b border-azulejo-100">
                  <label className="flex min-h-12 items-center justify-between gap-4 text-[17px] font-medium">
                    {c.name}
                    <input
                      type="checkbox"
                      checked={picked.includes(c.code)}
                      onChange={() => setPicked((p) => (p.includes(c.code) ? p.filter((x) => x !== c.code) : [...p, c.code]))}
                      className="h-6 w-6 shrink-0 accent-azulejo-600"
                    />
                  </label>
                </li>
              ))}
          </ul>
        </>
      )}
      <label className="mt-3 flex min-h-12 items-center justify-between gap-4 text-[17px] font-medium">
        {COPY.showName}
        <input type="checkbox" checked={showName} onChange={(e) => setShowName(e.target.checked)} className="h-6 w-6 shrink-0 accent-azulejo-600" />
      </label>
      {yearsLeft && (
        <label className="flex min-h-12 items-center justify-between gap-4 text-[17px] font-medium">
          {COPY.showPace(yearsLeft)}
          <input type="checkbox" checked={showPace} onChange={(e) => setShowPace(e.target.checked)} className="h-6 w-6 shrink-0 accent-azulejo-600" />
        </label>
      )}
      {kind === "map" && !yearsLeft && (
        <button type="button" onClick={onPace} className="min-h-12 text-left text-[17px] font-bold text-azulejo-600">
          {COPY.addPace}
        </button>
      )}
      {problem}
      <button type="button" disabled={busy || (kind === "plan" && !picked.length)} onClick={make} className={`${button} mt-3 bg-azulejo-600 text-white`}>
        {busy ? COPY.making : kind === "plan" ? COPY.makePlanCard(picked.length) : COPY.makeCard}
      </button>
      {active && (
        <button type="button" disabled={busy} onClick={turnOff} className="mt-2 min-h-11 w-full text-base font-medium text-red-700">
          {COPY.turnOff}
        </button>
      )}
    </BottomSheet>
  );
}
