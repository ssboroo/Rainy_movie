import { languages, type Locale } from "./messages";

export const locales = Object.keys(languages) as Locale[];
export const isLocale = (code: string): code is Locale => Object.hasOwn(languages, code);
export const localeTags = { mn: "mn-MN", en: "en-US", ru: "ru-RU", zh: "zh-CN", ko: "ko-KR" };
export const origin = "https://kinomon.cc";
export function localized(lang: Locale, path: string) {
  if (!path.startsWith("/") || path.startsWith("//")) return path;
  const rest = path.replace(/^\/(mn|en|ru|zh|ko)(?=\/|$|[?#])/, "");
  return "/" + lang + (rest === "/" ? "" : rest);
}
export function alternates(lang: Locale, path: string) {
  const url = (code: Locale) => origin + localized(code, path);
  return { canonical: url(lang), languages: {
    ...Object.fromEntries(locales.map(code => [code === "zh" ? "zh-Hans" : code, url(code)])),
    "x-default": url("en")
  } };
}
