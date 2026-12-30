"use client";

import { createContext, useContext, type ReactNode } from "react";
import { COPIES, type Copy, type Lang } from "@/lib/countries/copy";

const LangContext = createContext<Lang>("ru");

export function LangProvider({ lang, children }: { lang: Lang; children: ReactNode }) {
  return <LangContext.Provider value={lang}>{children}</LangContext.Provider>;
}

export const useLang = (): Lang => useContext(LangContext);
export const useCopy = (): Copy => COPIES[useLang()];

const KEY = "emigro-countries-lang";

/** The bot always opens Russian. Whoever switched to English gets it next time too. */
export function rememberedLang(): string | null {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
}

/** The Telegram signature sits in the hash, so the address keeps everything except the language. */
export function openLang(lang: Lang, remember = false): void {
  if (remember) {
    try {
      localStorage.setItem(KEY, lang);
    } catch {
      /* asked again next time */
    }
  }
  window.location.replace(`/${lang}/countries${window.location.search}${window.location.hash}`);
}
