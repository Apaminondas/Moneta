import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore,
} from "react"

export type Locale = "pt" | "en"

const LOCALE_STORAGE_KEY = "moneta-locale"
const LOCALE_CHANGE_EVENT = "moneta-locale-change"

interface LanguageContextValue {
  locale: Locale
  isEn: boolean
  setLocale: (next: Locale) => void
  toggleLocale: () => void
  tx: (pt: string, en: string) => string
}

function readStoredLocale(): Locale {
  try {
    const saved = window.localStorage.getItem(LOCALE_STORAGE_KEY)
    if (saved === "en" || saved === "pt") {
      return saved
    }
  } catch {
    // ignore storage errors
  }
  return "pt"
}

function getServerLocale(): Locale {
  return "pt"
}

function subscribeLocale(onStoreChange: () => void): () => void {
  const handleStorage = (event: StorageEvent) => {
    if (event.key === null || event.key === LOCALE_STORAGE_KEY) {
      onStoreChange()
    }
  }
  window.addEventListener("storage", handleStorage)
  window.addEventListener(LOCALE_CHANGE_EVENT, onStoreChange)
  return () => {
    window.removeEventListener("storage", handleStorage)
    window.removeEventListener(LOCALE_CHANGE_EVENT, onStoreChange)
  }
}

const LanguageContext = createContext<LanguageContextValue | null>(null)

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const locale = useSyncExternalStore(subscribeLocale, readStoredLocale, getServerLocale)

  useEffect(() => {
    document.documentElement.lang = locale === "en" ? "en" : "pt-BR"
  }, [locale])

  const setLocale = useCallback((next: Locale) => {
    try {
      window.localStorage.setItem(LOCALE_STORAGE_KEY, next)
    } catch {
      // ignore storage errors
    }
    document.documentElement.lang = next === "en" ? "en" : "pt-BR"
    window.dispatchEvent(new Event(LOCALE_CHANGE_EVENT))
  }, [])

  const toggleLocale = useCallback(() => {
    setLocale(locale === "pt" ? "en" : "pt")
  }, [locale, setLocale])

  const tx = useCallback(
    (pt: string, en: string) => (locale === "en" ? en : pt),
    [locale]
  )

  const value = useMemo<LanguageContextValue>(
    () => ({
      locale,
      isEn: locale === "en",
      setLocale,
      toggleLocale,
      tx,
    }),
    [locale, setLocale, toggleLocale, tx]
  )

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
}

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext)
  if (!ctx) {
    return {
      locale: "pt",
      isEn: false,
      setLocale: () => {},
      toggleLocale: () => {},
      tx: (pt) => pt,
    }
  }
  return ctx
}
