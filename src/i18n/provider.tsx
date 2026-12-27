"use client";

import { createContext, useContext, type ComponentProps, type ReactNode } from "react";
import { languages, translate, type Locale } from "./messages";

import { localized, isLocale } from "./routing";
import { useRouter } from "next/navigation";
export { languages };
const LocaleContext = createContext<{locale: Locale; change: (value: string) => void}>({ locale: "mn", change: () => {} });

export function LanguageProvider({ children, locale }: { children: ReactNode; locale: Locale }) {
  const router = useRouter();
  function change(value: string) {
    if (!isLocale(value) || value === locale) return;
    try {
      document.cookie = "kinomon_lang=" + value + "; Max-Age=31536000; Path=/; SameSite=Lax";
    } catch { /* The URL remains authoritative when cookies are blocked. */ }
    const path = localized(value, window.location.pathname);
    const query = new URLSearchParams(location.search);
    const search = document.querySelector<HTMLInputElement>('main input[name="q"]');
    if (search && path.endsWith("/search")) query.set("q", search.value);
    if (search && !path.endsWith("/search") && search.value) {
      try { sessionStorage.setItem("kinomon.draft", search.value); } catch {}
    }
    router.replace(path + (query.size ? "?" + query : "") + location.hash, { scroll: false });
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
  return <input ref={input => {
    if (!input || props.defaultValue !== undefined || input.value) return;
    try {
      input.value = sessionStorage.getItem("kinomon.draft") || "";
      sessionStorage.removeItem("kinomon.draft");
    } catch {}
  }} {...props} aria-label={t("Киноны нэр")} placeholder={t(props.placeholder ?? "")}/>;
}

export function LocalNav(props: ComponentProps<"nav">) {
  const { t } = useLocale();
  return <nav {...props} aria-label={t(props["aria-label"] ?? "")}/>;
}

export function Episodes(props: ComponentProps<"ol">) {
  const { t } = useLocale();
  return <ol {...props} aria-label={t("Ангиуд")}/>;
}
