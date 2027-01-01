"use client";

import { useEffect, useState } from "react";
import { api } from "@/components/countries/account";
import { BottomSheet } from "@/components/countries/BottomSheet";
import { useCopy, useLang } from "@/components/countries/lang";
import { telegramApp } from "@/components/countries/telegram";
import { BUTTON, TaskNote } from "@/components/countries/ui";
import { useTask } from "@/components/countries/useTask";
import { countryMarkShareText } from "@/lib/countries/country-mark-copy";
import { countryMarkImageUrl } from "@/lib/countries/country-mark-url";
import { countryFlag, countryName } from "@/lib/countries/list";
import { telegramShareUrl } from "@/lib/telegram/public-url";

const local = (url: string) => {
  const { pathname, search } = new URL(url);
  return pathname + search;
};

export function CountryMarkSheet({ code, onClose }: { code: string; onClose: () => void }) {
  const copy = useCopy();
  const lang = useLang();
  const { busy, note, setNote, run } = useTask();
  const story = countryMarkImageUrl(code, lang, "story");
  const wide = countryMarkImageUrl(code, lang, "wide");
  const text = countryMarkShareText(code, lang);
  const [picture, setPicture] = useState<File | null>(null);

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
      const ready = app?.shareMessage ? await api<{ id: string }>(`mark/message?lang=${lang}`, "POST", { code }) : 0;
      if (typeof ready !== "number") {
        app!.shareMessage!(ready.id);
        return;
      }
      const url = telegramShareUrl({ url: wide, text });
      const any = telegramApp();
      if (any?.openTelegramLink) any.openTelegramLink(url);
      else window.open(url, "_blank", "noopener");
    });

  const save = () => {
    const app = telegramApp("8.0");
    const url = `${story}&download=1`;
    if (app?.downloadFile) app.downloadFile({ url, file_name: `country-${code}.jpg` });
    else {
      const a = document.createElement("a");
      a.href = local(url);
      a.download = `country-${code}.jpg`;
      a.click();
    }
  };

  return (
    <BottomSheet title={`${countryFlag(code)} ${copy.countryMarkTitle}`} onClose={onClose}>
      <p className="mt-2 text-base font-medium">{countryName(code, lang)}</p>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={local(story)} alt={text} width={1080} height={1920} className="mx-auto mt-4 h-[38dvh] w-auto bg-azulejo-100" />
      <TaskNote>{note}</TaskNote>
      <button type="button" disabled={busy} onClick={send} className={`${BUTTON} mt-4 bg-azulejo-600 text-white`}>
        {copy.send}
      </button>
      <button type="button" disabled={busy} onClick={() => void (picture ? save() : undefined)} className={`${BUTTON} mt-2 bg-azulejo-100`}>
        {copy.instagram}
      </button>
    </BottomSheet>
  );
}