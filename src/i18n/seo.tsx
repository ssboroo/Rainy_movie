import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { translate, type Locale } from "./messages";
import { alternates, isLocale, localeTags, origin } from "./routing";

export type PageLanguage = { params: Promise<{ lang: string }> };
export function language(code: string) {
  if (!isLocale(code)) notFound();
  return code;
}

const summaries = {
  mn: "Кино, цуврал, ТВ шоуг төрөл, он, улсаар хайж, жүжигчид болон үйл явдалтай танилцаарай.",
  en: "Explore films, series and TV shows by genre, year and country. Discover cast details and plot summaries.",
  ru: "Ищите фильмы, сериалы и телешоу по жанру, году и стране. Узнайте сюжет и актёрский состав.",
  zh: "按类型、年份和国家浏览电影、剧集和电视节目，查看剧情简介与演员资料。",
  ko: "장르, 연도, 국가별로 영화와 시리즈, TV 프로그램을 찾아보고 줄거리와 출연진을 확인하세요."
};
export function pageMeta(lang: Locale, path: string, label: string, summary?: string | null, image?: string | null): Metadata {
  const englishHome = lang === "en" && path === "/";
  const title = englishHome ? "KINOMON — Free Movies & TV Shows Without Ads" : label + " · KINOMON";
  const description = englishHome ? "Watch free movies and TV shows without ads on KINOMON. Browse by genre, year or country and save favorites to your watchlist." : summary?.trim().slice(0, 170) || label + " — " + summaries[lang];
  const links = alternates(lang, path);
  const images = [image?.startsWith("https://image.tmdb.org/") ? image : origin + "/icon-512.png"];
  return { title, description, alternates: links,
    openGraph: { type: "website", title, description, locale: localeTags[lang].replace("-", "_"),
      siteName: "KINOMON", url: links.canonical, images },
    twitter: { card: image ? "summary_large_image" : "summary", title, description, images }
  };
}
export function section(path: string, key: string) {
  return async ({ params }: PageLanguage) => {
    const lang = language((await params).lang);
    return pageMeta(lang, path, translate(lang, key));
  };
}
export function JsonLd({ value }: { value: object }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(value).replace(/</g, "\\u003c") }}/>;
}
