"use client";

import { useEffect, useMemo, useState } from "react";
import { api } from "@/components/countries/account";
import { BottomSheet } from "@/components/countries/BottomSheet";
import { useCopy, useLang } from "@/components/countries/lang";
import { telegramApp } from "@/components/countries/telegram";
import { BUTTON, TaskNote } from "@/components/countries/ui";
import { useTask } from "@/components/countries/useTask";
import { countryMarkShareText } from "@/lib/countries/country-mark-copy";
import type { CountryMarkStats } from "@/lib/countries/country-mark-types";
import { CountryMarkClientPreview } from "@/components/countries/CountryMarkClientPreview";
import { countryMarkSheetPreviewClassName } from "@/lib/countries/country-mark-layout";
import { countryMarkImageUrl, countryMarkPreviewUrl } from "@/lib/countries/country-mark-url";
import { countriesMapLandingUrl } from "@/lib/countries/map-landing";
import { countryFlag, countryName } from "@/lib/countries/list";
import { telegramShareUrl } from "@/lib/telegram/public-url";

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

export function CountryMarkSheet({
  code,
  stats,
  onClose,
}: {
  code: string;
  stats: CountryMarkStats;
  onClose: () => void;
}) {
  const copy = useCopy();
  const lang = useLang();
  const { busy, note, setNote, run } = useTask();
  const story = useMemo(() => countryMarkImageUrl(code, lang, "story", stats), [code, lang, stats]);
  const wide = useMemo(() => countryMarkImageUrl(code, lang, "wide", stats), [code, lang, stats]);
  const square = useMemo(() => countryMarkImageUrl(code, lang, "square", stats), [code, lang, stats]);
  const landing = useMemo(
    () => countriesMapLandingUrl(lang, { source: "country_card", medium: "share_text", campaign: "unlock", content: code }),
    [lang, code]
  );
  const text = countryMarkShareText(code, lang, stats);
  const [picture, setPicture] = useState<File | null>(null);
  const [serverPreview, setServerPreview] = useState(false);

  useEffect(() => {
    let open = true;
    fetch(local(story))
      .then((res) => (res.ok ? res.blob() : null))
      .then((blob) => open && blob && setPicture(new File([blob], `country-${code}.jpg`, { type: "image/jpeg" })))
      .catch(() => undefined);
    return () => {
      open = false;
    };
  }, [story, code]);

  const send = () =>
    run(async () => {
      const app = telegramApp("8.0");
      const ready = app?.shareMessage
        ? await api<{ id: string }>(`mark/message?lang=${lang}`, "POST", {
            code,
            ordinal: stats.ordinal,
            total: stats.total,
            continents: stats.continents,
          })
        : 0;
      if (typeof ready !== "number") {
        app!.shareMessage!(ready.id);
        return;
      }
      const url = telegramShareUrl({ url: wide, text });
      const any = telegramApp();
      if (any?.openTelegramLink) any.openTelegramLink(url);
      else window.open(url, "_blank", "noopener");
    });

  const download = (variant: "story" | "square") => {
    const base = variant === "square" ? square : story;
    const app = telegramApp("8.0");
    const url = `${base}&download=1`;
    const file = variant === "square" ? `country-${code}-square.jpg` : `country-${code}.jpg`;
    if (app?.downloadFile) app.downloadFile({ url, file_name: file });
    else {
      const a = document.createElement("a");
      a.href = local(url);
      a.download = file;
      a.click();
    }
  };

  const postStory = () =>
    run(async () => {
      const copied = await copyUrl(landing);
      const app = telegramApp("7.8")!;
      const premium = app.initDataUnsafe?.user?.is_premium;
      app.shareToStory?.(story, premium ? { widget_link: { url: landing, name: copy.countryMarkCta.slice(0, 48) } } : { text: landing });
      return copied ? copy.copied : undefined;
    });

  const instagram = () =>
    run(async () => {
      const copied = copyUrl(landing);
      const files = picture ? [picture] : [];
      if (picture && navigator.maxTouchPoints > 0 && navigator.canShare?.({ files })) {
        const shared = await navigator.share({ files }).then(
          () => true,
          (err: unknown) => err instanceof DOMException && err.name === "AbortError"
        );
        if (shared) return setNote((await copied) ? copy.copied : "");
      }
      download("story");
      setNote((await copied) ? copy.instagramHow : landing);
    });

  const subtitle = `${copy.countryOrdinal(stats.ordinal)} · ${copy.countryMarkTotals(stats.total, stats.continents)}`;
  const previewClass = countryMarkSheetPreviewClassName;

  const actions = (
    <>
      <TaskNote>{note}</TaskNote>
      <button type="button" disabled={busy} onClick={send} className={`${BUTTON} mt-3 bg-azulejo-600 text-white`}>
        {copy.send}
      </button>
      <button type="button" disabled={busy} onClick={() => void instagram()} className={`${BUTTON} mt-2 bg-azulejo-100`}>
        {copy.instagram}
      </button>
      <button type="button" disabled={busy} onClick={() => download("story")} className={`${BUTTON} mt-2 bg-azulejo-100`}>
        {copy.saveImage}
      </button>
      <button type="button" disabled={busy} onClick={() => download("square")} className={`${BUTTON} mt-2 bg-azulejo-100`}>
        {copy.saveSquare}
      </button>
      <div className="mt-1 flex justify-center gap-8">
        {telegramApp("7.8") && (
          <button type="button" disabled={busy} onClick={postStory} className={QUIET}>
            {copy.story}
          </button>
        )}
        <button type="button" onClick={() => run(async () => ((await copyUrl(landing)) ? copy.copied : landing))} className={QUIET}>
          {copy.copyLink}
        </button>
      </div>
    </>
  );

  return (
    <BottomSheet title={`${countryFlag(code)} ${copy.countryMarkTitle}`} onClose={onClose} footer={actions}>
      <p className="mt-2 text-base font-medium">{countryName(code, lang)}</p>
      <p className="mt-1 text-sm text-azulejo-700">{subtitle}</p>
      <div className="mt-2 flex justify-center">
        {serverPreview ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={local(countryMarkPreviewUrl(code, lang, "story", stats))}
            alt={text}
            width={1080}
            height={1920}
            className={previewClass}
            decoding="async"
          />
        ) : (
          <CountryMarkClientPreview
            code={code}
            stats={stats}
            className={previewClass}
            onPhotoMissing={() => setServerPreview(true)}
          />
        )}
      </div>
    </BottomSheet>
  );
}