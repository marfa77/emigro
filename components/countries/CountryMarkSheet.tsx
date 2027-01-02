"use client";

import { useEffect, useMemo, useState } from "react";
import { api } from "@/components/countries/account";
import { BottomSheet } from "@/components/countries/BottomSheet";
import { useCopy, useLang } from "@/components/countries/lang";
import { telegramApp } from "@/components/countries/telegram";
import { useTask } from "@/components/countries/useTask";
import { countryMarkShareText } from "@/lib/countries/country-mark-copy";
import type { CountryMarkStats } from "@/lib/countries/country-mark-types";
import { CountryMarkClientPreview } from "@/components/countries/CountryMarkClientPreview";
import { countryMarkImageUrl } from "@/lib/countries/country-mark-url";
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
  const square = useMemo(() => countryMarkImageUrl(code, lang, "square", stats), [code, lang, stats]);
  const story = useMemo(() => countryMarkImageUrl(code, lang, "story", stats), [code, lang, stats]);
  const landing = useMemo(
    () => countriesMapLandingUrl(lang, { source: "country_card", medium: "share_text", campaign: "unlock", content: code }),
    [lang, code]
  );
  const text = countryMarkShareText(code, lang, stats);
  const [squareFile, setSquareFile] = useState<File | null>(null);
  const [serverPreview, setServerPreview] = useState(false);

  useEffect(() => {
    let open = true;
    fetch(local(square))
      .then((res) => (res.ok ? res.blob() : null))
      .then((blob) => open && blob && setSquareFile(new File([blob], `country-${code}-square.jpg`, { type: "image/jpeg" })))
      .catch(() => undefined);
    return () => {
      open = false;
    };
  }, [square, code]);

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
      const url = telegramShareUrl({ url: square, text });
      const any = telegramApp();
      if (any?.openTelegramLink) any.openTelegramLink(url);
      else window.open(url, "_blank", "noopener");
    });

  const postStory = () =>
    run(async () => {
      const copied = await copyUrl(landing);
      const app = telegramApp("7.8")!;
      const premium = app.initDataUnsafe?.user?.is_premium;
      app.shareToStory?.(story, premium ? { widget_link: { url: landing, name: copy.countryMarkCtaShort.slice(0, 48) } } : { text: landing });
      return copied ? copy.copied : undefined;
    });

  const instagram = () =>
    run(async () => {
      const copied = copyUrl(landing);
      const files = squareFile ? [squareFile] : [];
      if (squareFile && navigator.maxTouchPoints > 0 && navigator.canShare?.({ files })) {
        const shared = await navigator.share({ files }).then(
          () => true,
          (err: unknown) => err instanceof DOMException && err.name === "AbortError"
        );
        if (shared) return setNote((await copied) ? copy.copied : "");
      }
      download("square");
      setNote((await copied) ? copy.instagramHow : landing);
    });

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
        <button type="button" disabled={busy} onClick={() => download("square")} className={`${ACTION} bg-azulejo-100 text-azulejo-900`}>
          {copy.saveSquare}
        </button>
        <button type="button" disabled={busy} onClick={() => download("story")} className={`${ACTION} bg-azulejo-100 text-azulejo-900`}>
          {copy.saveImage}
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
      <div className="flex min-h-0 flex-1 flex-col overflow-hidden py-1">
        <div className="relative min-h-0 w-full flex-1 [container-type:size]">
          <div className="absolute inset-0 grid place-items-center">
            <div
              data-mark-preview
              className="aspect-square max-h-full max-w-full bg-azulejo-100"
              style={{ width: "min(100cqw, 100cqh)", height: "min(100cqw, 100cqh)" }}
            >
              {serverPreview ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={local(square)}
                  alt={text}
                  className="size-full object-contain"
                  decoding="async"
                />
              ) : (
                <CountryMarkClientPreview
                  code={code}
                  stats={stats}
                  format="square"
                  className="size-full"
                  onPhotoMissing={() => setServerPreview(true)}
                />
              )}
            </div>
          </div>
        </div>
      </div>
    </BottomSheet>
  );
}