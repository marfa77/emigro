"use client";

import { useEffect, useState } from "react";
import { api } from "@/components/countries/account";
import { useCopy, useLang } from "@/components/countries/lang";
import { telegramApp } from "@/components/countries/telegram";
import { BUTTON, TaskNote } from "@/components/countries/ui";
import { useTask } from "@/components/countries/useTask";
import { isFestive, planYear, type ShareKind } from "@/lib/countries/card";
import { telegramShareUrl } from "@/lib/telegram/public-url";

/** A card the server has made: its link, its pictures and what was switched on. */
export type CardLink = {
  url: string;
  text: string;
  story: string;
  wide: string;
  showName: boolean;
  showPace: boolean;
  showLived: boolean;
  codes?: string[];
  year?: number;
};

const QUIET = "min-h-11 text-base font-medium text-azulejo-600 disabled:opacity-60";

const local = (url: string) => {
  const { pathname, search } = new URL(url);
  return pathname + search;
};

const copyUrl = (url: string) =>
  navigator.clipboard?.writeText(url).then(
    () => true,
    () => false
  ) ?? Promise.resolve(false);

/** The finished card and the ways to send it. */
export function ShareResult({ kind, link, onNext }: { kind: ShareKind; link: CardLink; onNext: () => void }) {
  const copy = useCopy();
  const lang = useLang();
  const { busy, note, setNote, run } = useTask();
  const [picture, setPicture] = useState<File | null>(null);

  // Ready before the tap: phones open the share menu only right after it.
  const { story } = link;
  useEffect(() => {
    setPicture(null);
    let open = true;
    fetch(local(story))
      .then((res) => (res.ok ? res.blob() : null))
      .then((blob) => open && blob && setPicture(new File([blob], `my-${kind}.jpg`, { type: "image/jpeg" })))
      .catch(() => undefined);
    return () => {
      open = false;
    };
  }, [story, kind]);

  const send = () =>
    run(async () => {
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

  const save = () => {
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

  const postStory = () =>
    run(async () => {
      const copied = await copyUrl(link.url);
      const app = telegramApp("7.8")!;
      // Only Premium accounts may put a link on a story. The picture says the rest: a long caption covers it in Telegram for Mac.
      const premium = app.initDataUnsafe?.user?.is_premium;
      app.shareToStory?.(link.story, premium ? { widget_link: { url: link.url, name: copy.makeMap.slice(0, 48) } } : { text: link.url });
      return copied ? copy.copied : undefined;
    });

  /** Instagram has no web link for posting, so the phone's own menu hands it the picture; elsewhere it is saved. */
  const instagram = async () => {
    const copied = copyUrl(link.url);
    const files = picture ? [picture] : [];
    if (picture && navigator.maxTouchPoints > 0 && navigator.canShare?.({ files })) {
      const shared = await navigator.share({ files }).then(
        () => true,
        (err: unknown) => err instanceof DOMException && err.name === "AbortError"
      );
      if (shared) return setNote((await copied) ? copy.copied : "");
    }
    save();
    setNote((await copied) ? copy.instagramHow : link.url);
  };

  return (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={local(link.story)} alt={link.text} width={1080} height={1920} className="mx-auto mt-4 h-[38dvh] w-auto bg-azulejo-100" />
      <TaskNote>{note}</TaskNote>
      {/* Two ways out, the rest stays quiet. */}
      <button type="button" disabled={busy} onClick={send} className={`${BUTTON} mt-4 bg-azulejo-600 text-white`}>
        {copy.send}
      </button>
      <button type="button" disabled={busy} onClick={() => void instagram()} className={`${BUTTON} mt-2 bg-azulejo-100`}>
        {copy.instagram}
      </button>
      <div className="mt-1 flex justify-center gap-8">
        {telegramApp("7.8") && (
          <button type="button" disabled={busy} onClick={postStory} className={QUIET}>
            {copy.story}
          </button>
        )}
        <button type="button" onClick={() => run(async () => ((await copyUrl(link.url)) ? copy.copied : link.url))} className={QUIET}>
          {copy.copyLink}
        </button>
      </div>
      {kind === "year" && (
        <button type="button" onClick={onNext} className={`${BUTTON} mt-1 bg-eletrico-300 text-azulejo-900`}>
          {isFestive() ? copy.thenLetter : copy.thenPlan(planYear())}
        </button>
      )}
    </>
  );
}
