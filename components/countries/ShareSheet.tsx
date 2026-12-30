"use client";

import { useCopy, useLang } from "@/components/countries/lang";
import { useEffect, useState } from "react";
import { api, readAccount } from "@/components/countries/account";
import { BottomSheet } from "@/components/countries/BottomSheet";
import { telegramApp } from "@/components/countries/telegram";
import { isFestive, planYear, recapYear, type ShareKind } from "@/lib/countries/card";
import { COUNTRIES, countryFlag, countryName, searchCountries } from "@/lib/countries/list";
import { countVisited, isCounted, type Marks } from "@/lib/countries/marks";
import { roundYears, travelPace } from "@/lib/countries/pace";
import { loadAge } from "@/lib/countries/store";
import { telegramShareUrl } from "@/lib/telegram/public-url";

type Link = { url: string; text: string; showName: boolean; showPace: boolean; showLived: boolean; story: string; wide: string; codes?: string[]; year?: number };

const button = "min-h-12 w-full rounded-xl px-4 text-[17px] font-bold disabled:opacity-60";
const quiet = "min-h-11 text-base font-medium text-azulejo-600 disabled:opacity-60";
const local = (url: string) => {
  const { pathname, search } = new URL(url);
  return pathname + search;
};

type Props = {
  kind: ShareKind;
  marks: Marks;
  /** Countries picked for the year that may be missing on the map. */
  onVisited: (codes: string[]) => void;
  /** After the year comes the plan. */
  onNext: () => void;
  /** The person came here from the pace sheet to put it on the card. */
  withPace: boolean;
  flush: () => Promise<boolean>;
  onPace: () => void;
  onClose: () => void;
};

export function ShareSheet({ kind, marks, onVisited, onNext, withPace, flush, onPace, onClose }: Props) {
  const copy = useCopy();
  const lang = useLang();
  const [signedIn] = useState(() => Boolean(readAccount()));
  const [active, setActive] = useState<Link | null>(null);
  const [card, setCard] = useState<Link | null>(null);
  const [showName, setShowName] = useState(false);
  const [showPace, setShowPace] = useState(withPace);
  const hasLived = kind === "map" && Object.values(marks).includes("lived");
  const [showLived, setShowLived] = useState(true);
  const [yearsLeft] = useState(() => {
    const exact = travelPace(countVisited(marks), Number(loadAge()))?.yearsLeft;
    return kind === "map" && exact ? roundYears(exact) : null;
  });
  const [picked, setPicked] = useState<string[]>(() => (kind === "plan" ? COUNTRIES.filter((c) => marks[c.code] === "want").map((c) => c.code) : []));
  const comesFirst = (code: string) => picked.includes(code) || (kind === "year" ? isCounted(marks[code]) : marks[code] === "want");
  // The order stays put while the boxes are being ticked.
  const [first, setFirst] = useState(() => new Set(COUNTRIES.filter((c) => comesFirst(c.code)).map((c) => c.code)));
  const [query, setQuery] = useState("");
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");
  const [picture, setPicture] = useState<File | null>(null);

  useEffect(() => {
    if (!signedIn) return;
    let open = true;
    void api<Record<ShareKind, Link | null>>(`share?lang=${lang}`).then((links) => {
      const link = typeof links === "number" ? null : links[kind];
      if (!open || !link) return;
      setActive(link);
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
  }, [kind, lang, signedIn]);

  // Ready before the tap: phones open the share menu only right after it.
  const story = card?.story;
  useEffect(() => {
    setPicture(null);
    if (!story) return;
    let open = true;
    fetch(local(story))
      .then((res) => (res.ok ? res.blob() : null))
      .then((blob) => open && blob && setPicture(new File([blob], `my-${kind}.jpg`, { type: "image/jpeg" })))
      .catch(() => undefined);
    return () => {
      open = false;
    };
  }, [story, kind]);

  const [title, what] =
    kind === "map"
      ? [copy.shareMap, copy.shareMapWhat]
      : kind === "year"
        ? [copy.yearTitle(recapYear()), copy.yearWhat]
        : isFestive()
          ? [copy.letterTitle(planYear()), copy.letterWhat]
          : [copy.planTitle(planYear()), copy.planWhat];

  const during = async (work: () => Promise<string | void>) => {
    setBusy(true);
    setNote("");
    setNote((await work()) ?? "");
    setBusy(false);
  };

  const make = () =>
    during(async () => {
      // The card is drawn from the account, so the last taps have to be there first.
      if (kind === "map" && !(await flush())) return copy.shareFailed;
      const answer = await api<{ link: Link }>(`share?lang=${lang}`, "POST", { kind, showName, ...(kind !== "map" ? { codes: picked } : {}), ...(showPace && yearsLeft ? { yearsLeft } : {}), ...(hasLived ? { showLived } : {}) });
      if (typeof answer === "number") return answer === 401 ? copy.expired : copy.shareFailed;
      setCard(answer.link);
      if (kind === "year") onVisited(picked);
      setActive(answer.link);
    });

  const turnOff = () =>
    during(async () => {
      if (typeof (await api("share", "DELETE", { kind })) === "number") return copy.shareFailed;
      setCard(null);
      setActive(null);
      return copy.linkOff;
    });

  const send = (link: Link) =>
    during(async () => {
      const app = telegramApp("8.0");
      const ready = app?.shareMessage ? await api<{ id: string }>(`share/message?lang=${lang}`, "POST", { kind }) : 0;
      if (typeof ready !== "number") {
        app!.shareMessage!(ready.id);
        return;
      }
      const url = telegramShareUrl({ url: link.url, text: link.text });
      const any = telegramApp();
      if (any?.openTelegramLink) any.openTelegramLink(url);
      else window.open(url, "_blank", "noopener");
    });

  const copyUrl = async (link: Link) => {
    try {
      await navigator.clipboard.writeText(link.url);
      return true;
    } catch {
      return false;
    }
  };

  const postStory = (link: Link) =>
    during(async () => {
      const copied = await copyUrl(link);
      const app = telegramApp("7.8")!;
      // Only Premium accounts may put a link on a story. The picture says the rest: a long caption covers it in Telegram for Mac.
      const premium = app.initDataUnsafe?.user?.is_premium;
      app.shareToStory?.(link.story, premium ? { widget_link: { url: link.url, name: copy.makeMap.slice(0, 48) } } : { text: link.url });
      return copied ? copy.copied : undefined;
    });

  /** Instagram has no web link for posting, so the phone's own menu hands it the picture; elsewhere it is saved. */
  const instagram = async (link: Link) => {
    const copied = copyUrl(link);
    const files = picture ? [picture] : [];
    if (picture && navigator.maxTouchPoints > 0 && navigator.canShare?.({ files })) {
      const shared = await navigator.share({ files }).then(
        () => true,
        (err: unknown) => err instanceof DOMException && err.name === "AbortError"
      );
      if (shared) return setNote((await copied) ? copy.copied : "");
    }
    save(link);
    setNote((await copied) ? copy.instagramHow : link.url);
  };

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
        <p className="mt-3 text-base">{copy.shareSignIn}</p>
        <a href={copy.botLink} className={`${button} mt-5 flex items-center justify-center bg-azulejo-600 text-white`}>
          {copy.openTelegram}
        </a>
      </BottomSheet>
    );

  if (card)
    return (
      <BottomSheet title={title} onClose={onClose}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={local(card.story)} alt={card.text} width={1080} height={1920} className="mx-auto mt-4 h-[38dvh] w-auto bg-azulejo-100" />
        {problem}
        {/* Two ways out, the rest stays quiet. */}
        <button type="button" disabled={busy} onClick={() => send(card)} className={`${button} mt-4 bg-azulejo-600 text-white`}>
          {copy.send}
        </button>
        <button type="button" disabled={busy} onClick={() => void instagram(card)} className={`${button} mt-2 bg-azulejo-100`}>
          {copy.instagram}
        </button>
        <div className="mt-1 flex justify-center gap-8">
          {telegramApp("7.8") && (
            <button type="button" disabled={busy} onClick={() => postStory(card)} className={quiet}>
              {copy.story}
            </button>
          )}
          <button type="button" onClick={() => during(async () => ((await copyUrl(card)) ? copy.copied : card.url))} className={quiet}>
            {copy.copyLink}
          </button>
        </div>
        {kind === "year" && (
          <button type="button" onClick={onNext} className={`${button} mt-1 bg-eletrico-300 text-azulejo-900`}>
            {isFestive() ? copy.thenLetter : copy.thenPlan(planYear())}
          </button>
        )}
      </BottomSheet>
    );

  return (
    <BottomSheet title={title} onClose={onClose}>
      <p className="mt-2 text-base">{what}</p>
      {kind !== "map" && (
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
            {/* Likely answers come first: visited for the year, wanted for the plan. */}
            {[...searchCountries(query, undefined, lang)]
              .sort((a, b) => Number(first.has(b.code)) - Number(first.has(a.code)))
              .map((c) => (
                <li key={c.code} className="border-b border-azulejo-100">
                  <label className="flex min-h-12 items-center justify-between gap-4 text-[17px] font-medium">
                    <span>
                      <span aria-hidden className="mr-3">{countryFlag(c.code)}</span>
                      {countryName(c.code, lang)}
                    </span>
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
        {copy.showName}
        <input type="checkbox" checked={showName} onChange={(e) => setShowName(e.target.checked)} className="h-6 w-6 shrink-0 accent-azulejo-600" />
      </label>
      {hasLived && (
        <label className="flex min-h-12 items-center justify-between gap-4 text-[17px] font-medium">
          {copy.showLived}
          <input type="checkbox" checked={showLived} onChange={(e) => setShowLived(e.target.checked)} className="h-6 w-6 shrink-0 accent-azulejo-600" />
        </label>
      )}
      {yearsLeft && (
        <label className="flex min-h-12 items-center justify-between gap-4 text-[17px] font-medium">
          {copy.showPace(yearsLeft)}
          <input type="checkbox" checked={showPace} onChange={(e) => setShowPace(e.target.checked)} className="h-6 w-6 shrink-0 accent-azulejo-600" />
        </label>
      )}
      {kind === "map" && !yearsLeft && (
        <button type="button" onClick={onPace} className="min-h-12 text-left text-[17px] font-bold text-azulejo-600">
          {copy.addPace}
        </button>
      )}
      {problem}
      <button type="button" disabled={busy || (kind !== "map" && !picked.length)} onClick={make} className={`${button} mt-3 bg-azulejo-600 text-white`}>
        {busy ? copy.making : kind !== "map" ? copy.makePickedCard(picked.length) : copy.makeCard}
      </button>
      {active && (
        <button type="button" disabled={busy} onClick={turnOff} className="mt-2 min-h-11 w-full text-base font-medium text-red-700">
          {copy.turnOff}
        </button>
      )}
    </BottomSheet>
  );
}
