"use client";

import Link from "@/components/local-link";
import { Globe2, ChevronDown, Bookmark } from "lucide-react";
import { usePathname } from "next/navigation";
import CoffeeButton from "@/components/coffee-button";
import { languages, useLocale } from "@/i18n/provider";

const links = [
  ["/", "Нүүр"], ["/kinonuud", "Кино"], ["/series", "Цуврал"],
  ["/tv-show", "ТВ шоу"], ["/upcoming", "Upcoming"], ["/iluu-uzsen", "Их үзсэн"], ["/search", "Хайлт"]
] as const;

export default function SiteHeader() {
  const { locale, change, t } = useLocale();
  const path = usePathname().slice(locale.length + 1) || "/";
  return <header className="sticky top-0 z-30 border-b border-white/10 bg-[#08090c]/95 backdrop-blur-xl pt-[env(safe-area-inset-top)]">
    <div className="mx-auto flex max-w-[1440px] flex-wrap items-center gap-x-2 px-3 py-2 sm:gap-x-3 md:px-8 xl:min-h-16 xl:gap-x-8">
      <Link href="/" className="text-lg font-black tracking-[.13em] sm:text-xl">KINO<span className="text-[#e50914]">MON</span></Link>
      <nav aria-label={t("Үндсэн цэс")} className="order-3 flex w-full items-center gap-5 overflow-x-auto whitespace-nowrap pt-2 text-sm font-bold text-white/75 shelf-rail xl:order-2 xl:w-auto xl:flex-1 xl:pt-0">
        {links.map(([href,label]) => <Link key={href} href={href} aria-current={path === href ? "page" : undefined}
          className="border-b-2 border-transparent py-1 hover:text-white aria-[current=page]:border-[#e50914] aria-[current=page]:text-white">{label === "Upcoming" ? ({mn:"Удахгүй",en:"Upcoming",ru:"Скоро",zh:"即将上映",ko:"개봉 예정"}[locale]) : t(label)}</Link>)}
      </nav>
      <div className="order-2 ml-auto flex min-w-0 items-center gap-1 sm:gap-2 xl:order-3">
        <Link href="/my-list" aria-label={t("Миний жагсаалт")} className="p-1 hover:text-red-400"><Bookmark size={19}/></Link>
        <CoffeeButton/>
        <label className="relative flex h-9 items-center gap-1 rounded-full border border-white/20 bg-white/5 px-1.5 sm:gap-1.5 sm:px-2.5 text-xs font-bold hover:bg-white/10 focus-within:ring-2 focus-within:ring-white">
          <Globe2 size={15} aria-hidden="true"/>
          <span aria-hidden="true" className="sm:hidden">{locale.toUpperCase()}</span>
          <span aria-hidden="true" className="hidden sm:inline">{languages[locale]}</span>
          <ChevronDown size={13} aria-hidden="true" className="hidden min-[360px]:block"/>
          <select id="site-language" aria-label={t("Хэл сонгох")} value={locale}
            className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
            onChange={event => change(event.currentTarget.value)}>
            {Object.entries(languages).map(([code,name]) => <option className="bg-[#15151b] text-white" key={code} value={code} lang={code}>{name}</option>)}
          </select>
        </label>
      </div>
    </div>
  </header>;
}
