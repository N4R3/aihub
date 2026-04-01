"use client";

import { useLocalStorage } from "./useLocalStorage";

export type AppLanguage = "hu" | "en";

export function useLanguage() {
  const [lang, setLang] = useLocalStorage<AppLanguage>("aihub_lang", "hu");
  const t = <T,>(hu: T, en: T) => (lang === "hu" ? hu : en);
  return { lang, setLang, t };
}

