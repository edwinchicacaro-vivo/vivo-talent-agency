"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";

/** Languages offered in the language menu. Spanish is the main one. */
export const LANGUAGES = [
  { value: "es", label: "ES", name: "Español" },
  { value: "en", label: "EN", name: "English" },
  { value: "fr", label: "FR", name: "Français" },
  { value: "it", label: "IT", name: "Italiano" },
  { value: "pt", label: "PT", name: "Português" },
  { value: "ru", label: "RU", name: "Русский" },
  { value: "zh", label: "中文", name: "中文" },
  { value: "ko", label: "한국어", name: "한국어" },
] as const;

export type Lang = (typeof LANGUAGES)[number]["value"];
/** Text written in the code in Spanish and English; other languages come from the dictionaries. */
export type Bi = { es: string; en: string };
export type Dictionary = Record<string, string>;

const STORAGE_KEY = "vta-lang";

const DICTIONARIES: Record<Exclude<Lang, "es" | "en">, () => Promise<{ default: Dictionary }>> = {
  fr: () => import("./locales/fr"),
  it: () => import("./locales/it"),
  pt: () => import("./locales/pt"),
  ru: () => import("./locales/ru"),
  zh: () => import("./locales/zh"),
  ko: () => import("./locales/ko"),
};

function isLang(value: unknown): value is Lang {
  return LANGUAGES.some((item) => item.value === value);
}

/**
 * Pick the text for a language. Dictionaries are keyed by the Spanish text with
 * every number replaced by "#", so figures from the site configuration still match.
 * Text without a translation falls back to English.
 */
export function translate(lang: Lang, dict: Dictionary | null, es: string, en: string): string {
  if (lang === "es") return es;
  if (lang === "en" || !dict) return en;
  const numbers = es.match(/\d+/g) ?? [];
  const found = dict[es.replace(/\d+/g, "#")];
  if (!found) return en;
  let i = 0;
  return found.replace(/#/g, () => numbers[i++] ?? "");
}

type LangContext = {
  lang: Lang;
  setLang: (lang: Lang) => void;
  /** Inline translation: tr("Hola", "Hello") */
  tr: (es: string, en: string) => string;
  /** Pick the current language from a { es, en } pair */
  l: (pair: Bi) => string;
};

const Ctx = createContext<LangContext>({
  lang: "es",
  setLang: () => {},
  tr: (es) => es,
  l: (pair) => pair.es,
});

function subscribeLang(onStoreChange: () => void) {
  window.addEventListener("storage", onStoreChange);
  window.addEventListener("vta-lang", onStoreChange);
  return () => {
    window.removeEventListener("storage", onStoreChange);
    window.removeEventListener("vta-lang", onStoreChange);
  };
}

function readSavedLang(): Lang {
  const saved = window.localStorage.getItem(STORAGE_KEY);
  return isLang(saved) ? saved : "es";
}

export function LangProvider({ children }: { children: ReactNode }) {
  // Spanish is the default on the server; the saved choice is read after hydration.
  const stored = useSyncExternalStore(subscribeLang, readSavedLang, () => "es" as Lang);
  const [override, setOverride] = useState<Lang | null>(null);
  const lang = override ?? stored;
  const [loaded, setLoaded] = useState<{ lang: Lang; dict: Dictionary } | null>(null);

  useEffect(() => {
    document.documentElement.lang = lang;
    if (lang === "es" || lang === "en") return;
    let cancelled = false;
    void DICTIONARIES[lang]().then((mod) => {
      if (!cancelled) setLoaded({ lang, dict: mod.default });
    });
    return () => {
      cancelled = true;
    };
  }, [lang]);

  const setLang = useCallback((next: Lang) => {
    setOverride(next);
    window.localStorage.setItem(STORAGE_KEY, next);
    window.dispatchEvent(new Event("vta-lang"));
  }, []);

  const dict = loaded?.lang === lang ? loaded.dict : null;

  const value = useMemo<LangContext>(
    () => ({
      lang,
      setLang,
      tr: (es, en) => translate(lang, dict, es, en),
      l: (pair) => translate(lang, dict, pair.es, pair.en),
    }),
    [lang, dict, setLang],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useLang() {
  return useContext(Ctx);
}
