"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { api } from "@/components/countries/account";
import { BottomSheet } from "@/components/countries/BottomSheet";
import { useCopy, useLang } from "@/components/countries/lang";
import { telegramApp } from "@/components/countries/telegram";
import { TaskNote } from "@/components/countries/ui";
import { useTask } from "@/components/countries/useTask";
import { countryMarkShareText } from "@/lib/countries/country-mark-copy";
import type { CountryMarkStats } from "@/lib/countries/country-mark-types";
import { CountryMarkClientPreview } from "@/components/countries/CountryMarkClientPreview";
import {
  countryMarkSheetPreviewFormat,
  countryMarkSheetPreviewSize,
} from "@/lib/countries/country-mark-layout";
import { countryMarkImageUrl, countryMarkPreviewUrl } from "@/lib/countries/country-mark-url";
import { countriesMapLandingUrl } from "@/lib/countries/map-landing";
import { countryFlag } from "@/lib/countries/list";
import { telegramShareUrl } from "@/lib/telegram/public-url";

const ACTION =
  "min-h-10 rounded-lg px-2 text-[15px] font-bold leading-tight disabled:opacity-60";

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
  const cardAreaRef = useRef<HTMLDivElement>(null);
  const [preview, setPreview] = useState<{ format: "story" | "square"; width: number; height: number } | null>(null);

  useLayoutEffect(() => {
    const node = cardAreaRef.current;
    if (!node) return;
    const measure = () => {
      const { width: aw, height: ah } = node.getBoundingClientRect();
      const format = countryMarkSheetPreviewFormat(aw, ah);
      const { width, height } = countryMarkSheetPreviewSize(format, aw, ah);
      setPreview({ format, width, height });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(node);
    return () => ro.disconnect();
  }, []);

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

  const sheetFormat = preview?.format ?? "story";

  const actions = (
    <>
      {note ? (
        <p role="status" className="mb-2 text-center text-sm font-bold">
          {note}
        </p>
      ) : null}
      <div className="grid grid-cols-2 gap-2">
        <button type="button" disabled={busy} onClick={send} className={`${ACTION} bg-azulejo-600 text-white`}>
          {copy.send}
        </button>
        <button type="button" disabled={busy} onClick={() => void instagram()} className={`${ACTION} bg-azulejo-100 text-azulejo-900`}>
          {copy.instagram}
        </button>
        <button type="button" disabled={busy} onClick={() => download("story")} className={`${ACTION} bg-azulejo-100 text-azulejo-900`}>
          {copy.saveImage}
        </button>
        <button type="button" disabled={busy} onClick={() => download("square")} className={`${ACTION} bg-azulejo-100 text-azulejo-900`}>
          {copy.saveSquare}
        </button>
      </div>
      <div className="mt-1.5 flex flex-wrap items-center justify-center gap-x-4 gap-y-1">
        {telegramApp("7.8") && (
          <button type="button" disabled={busy} onClick={postStory} className="min-h-9 text-sm font-medium text-azulejo-600">
            {copy.story}
          </button>
        )}
        <button
          type="button"
          onClick={() => run(async () => ((await copyUrl(landing)) ? copy.copied : landing))}
          className="min-h-9 text-sm font-medium text-azulejo-600"
        >
          {copy.copyLink}
        </button>
      </div>
    </>
  );

  return (
    <BottomSheet
      title={`${countryFlag(code)} ${copy.countryMarkTitle}`}
      onClose={onClose}
      footer={actions}
      compact
      fitViewport
    >
      <div ref={cardAreaRef} className="flex min-h-0 flex-1 items-center justify-center py-1">
        {preview &&
          (serverPreview ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={local(countryMarkPreviewUrl(code, lang, sheetFormat, stats))}
              alt={text}
              width={sheetFormat === "square" ? 1080 : 1080}
              height={sheetFormat === "square" ? 1080 : 1920}
              className="max-h-full max-w-full shrink-0 bg-azulejo-100 object-contain"
              style={{ width: preview.width, height: preview.height }}
              decoding="async"
            />
          ) : (
            <CountryMarkClientPreview
              code={code}
              stats={stats}
              format={sheetFormat}
              className="max-h-full max-w-full shrink-0 bg-azulejo-100"
              style={{ width: preview.width, height: preview.height }}
              onPhotoMissing={() => setServerPreview(true)}
            />
          ))}
      </div>
    </BottomSheet>
  );
}