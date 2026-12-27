"use client";

import { createContext, useContext, useEffect, useState, type ComponentProps, type ReactNode } from "react";
import { languages, translate, type Locale } from "./messages";

export { languages };
const key = "kinomon.locale";
const valid = (value: string | null): value is Locale => !!value && Object.hasOwn(languages, value);
const LocaleContext = createContext({ locale: "mn" as Locale, change: (value: string) => { void value; } });

export function LanguageProvider({ children }: { children: ReactNode }) {
  // Use the same initial locale on the server and client so ISR stays shared.
  const [locale, setLocale] = useState<Locale>("mn");
  useEffect(() => {
    const sync = (event?: StorageEvent) => {
      if (event && event.key !== null && event.key !== key) return;
      try {
        const value = localStorage.getItem(key);
        setLocale(valid(value) ? value : "mn");
      } catch { /* Storage is optional in private browsing. */ }
    };
    sync();
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);
  useEffect(() => { document.documentElement.lang = locale; }, [locale]);
  function change(value: string) {
    if (!valid(value)) return;
    setLocale(value);
    try { localStorage.setItem(key, value); } catch { /* Keep the in-memory choice. */ }
  }
  return <LocaleContext.Provider value={{ locale, change }}>{children}</LocaleContext.Provider>;
}

export function useLocale() {
  const context = useContext(LocaleContext);
  return { ...context, t: (text: string) => translate(context.locale, text) };
}

export function T({ text, count }: { text: string; count?: number }) {
  const { locale, t } = useLocale();
  return count === undefined ? t(text) : t(text).replace("{n}", new Intl.NumberFormat(locale).format(count));
}

export function SearchInput(props: ComponentProps<"input">) {
  const { t } = useLocale();
  return <input {...props} aria-label={t("Киноны нэр")} placeholder={t(props.placeholder ?? "")}/>;
}

export function LocalNav(props: ComponentProps<"nav">) {
  const { t } = useLocale();
  return <nav {...props} aria-label={t(props["aria-label"] ?? "")}/>;
}

export function Episodes(props: ComponentProps<"ol">) {
  const { t } = useLocale();
  return <ol {...props} aria-label={t("Ангиуд")}/>;
}
