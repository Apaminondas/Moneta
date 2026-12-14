"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore,
} from "react";
import { getIntlLocale, LOCALE_STORAGE_KEY, tx as translateText, type Locale } from "@/lib/i18n";

interface LanguageContextValue {
  locale: Locale;
  isEn: boolean;
  intlLocale: string;
  setLocale: (next: Locale) => void;
  toggleLocale: () => void;
  tx: (pt: string, en: string) => string;
}

const LOCALE_CHANGE_EVENT = "moneta-locale-change";

function readStoredLocale(): Locale {
  try {
    const saved = window.localStorage.getItem(LOCALE_STORAGE_KEY);
    if (saved === "en" || saved === "pt") {
      return saved;
    }
  } catch {
    // Ignore storage access errors in restricted browsing contexts
  }
  return "pt";
}

function getServerLocale(): Locale {
  return "pt";
}

function subscribeLocale(onStoreChange: () => void): () => void {
  const handleStorage = (event: StorageEvent) => {
    if (event.key === null || event.key === LOCALE_STORAGE_KEY) {
      onStoreChange();
    }
  };
  window.addEventListener("storage", handleStorage);
  window.addEventListener(LOCALE_CHANGE_EVENT, onStoreChange);
  return () => {
    window.removeEventListener("storage", handleStorage);
    window.removeEventListener(LOCALE_CHANGE_EVENT, onStoreChange);
  };
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const locale = useSyncExternalStore(subscribeLocale, readStoredLocale, getServerLocale);

  useEffect(() => {
    document.documentElement.lang = locale === "en" ? "en" : "pt-BR";
  }, [locale]);

  const setLocale = useCallback((next: Locale) => {
    try {
      window.localStorage.setItem(LOCALE_STORAGE_KEY, next);
    } catch {
      // Ignore storage access errors
    }
    document.documentElement.lang = next === "en" ? "en" : "pt-BR";
    window.dispatchEvent(new Event(LOCALE_CHANGE_EVENT));
  }, []);

  const toggleLocale = useCallback(() => {
    setLocale(locale === "pt" ? "en" : "pt");
  }, [locale, setLocale]);

  const tx = useCallback(
    (pt: string, en: string) => translateText(locale, pt, en),
    [locale]
  );

  const value = useMemo<LanguageContextValue>(
    () => ({
      locale,
      isEn: locale === "en",
      intlLocale: getIntlLocale(locale),
      setLocale,
      toggleLocale,
      tx,
    }),
    [locale, setLocale, toggleLocale, tx]
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    return {
      locale: "pt",
      isEn: false,
      intlLocale: "pt-BR",
      setLocale: () => {},
      toggleLocale: () => {},
      tx: (pt) => pt,
    };
  }
  return ctx;
}
