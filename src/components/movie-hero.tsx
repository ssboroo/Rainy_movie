"use client";
import { useLocale } from "@/i18n/provider";

import { ChevronLeft, ChevronRight, Pause, Play, Star, ArrowUpRight } from "lucide-react";
import Link from "@/components/local-link";
import { useEffect, useState } from "react";

type Slide = { rating: number | null; runtime: number | null; slug: string; title: string; english?: string; description: string | null; image: string; year: number | null; genres: string[] };

export default function MovieHero({ slides }: { slides: Slide[] }) {
  const { t, locale } = useLocale();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const count = slides.length;

  useEffect(() => {
    if (paused || hovered || count < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => setIndex(current => (current + 1) % count), 6500);
    return () => window.clearInterval(timer);
  }, [count, hovered, paused, index]);

  const slide = slides[index % count];
  if (!slide) return null;
  const description = locale === "mn" ? slide.description || slide.english : slide.english || slide.description;
  const move = (offset: number) => setIndex(current => (current + offset + count) % count);

  return (
    <section aria-label={t("Шинэ, тренд кино")} className="relative isolate flex min-h-[min(640px,70svh)] items-end overflow-hidden bg-[#130c10]"
      onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}
      onFocusCapture={event => { if (!event.currentTarget.contains(event.relatedTarget)) setHovered(true); }}
      onBlurCapture={event => { if (!event.currentTarget.contains(event.relatedTarget)) setHovered(false); }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img key={slide.image} src={slide.image} alt="" fetchPriority={index === 0 ? "high" : "auto"}
        className="feature-still absolute inset-0 -z-20 h-full w-full object-cover object-[65%_center]" />
      <div className="feature-shade absolute inset-0 -z-10" />
      <div className="mx-auto flex w-full max-w-[1440px] flex-wrap items-end justify-between gap-6 px-5 pb-8 pt-40 md:px-8 md:pb-14">
        <div className="max-w-2xl">
          <div className="mb-5 flex flex-wrap items-center gap-3 font-bold">
            <span className="inline-flex items-center gap-2 text-xs uppercase tracking-widest"><span className="h-2 w-2 rounded-full bg-red-500 shadow-[0_0_16px_#ff2020]"/>{t("Шинэ, тренд кино")}</span>
            {slide.rating != null && slide.rating > 0 && <span className="flex items-center gap-1 rounded-md border border-yellow-300/30 bg-black/40 px-2 py-1 text-xs text-yellow-300"><Star size={13} fill="currentColor"/> {slide.rating.toFixed(1)}</span>}
            {slide.runtime && <span className="text-xs text-white/75">{slide.runtime} {t("мин")}</span>}
          </div>
          <p className="mb-3 text-sm font-semibold text-white/75">{[slide.year, ...slide.genres.slice(0, 3).map(t)].filter(Boolean).join(" · ")}</p>
          <h1 className="text-balance break-words text-4xl font-extrabold leading-[1.08] tracking-tight sm:text-6xl lg:text-7xl">{slide.title}</h1>
          {description && <p className="mt-4 line-clamp-3 max-w-xl text-sm leading-7 text-white/80 md:text-base">{description}</p>}
          <Link href={`/kino/${slide.slug}`} className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#e50914] px-6 py-3.5 text-sm font-extrabold text-white hover:bg-[#bc0810]">
            {t("Дэлгэрэнгүй")} <ArrowUpRight size={19} aria-hidden="true"/>
          </Link>
        </div>
        {count > 1 && <div className="flex flex-col gap-4 md:items-end">
          <div className="flex gap-2">
            {slides.map((entry, n) => <button key={entry.slug} aria-label={entry.title} aria-pressed={index === n}
              onClick={() => setIndex(n)} className="feature-dot" />)}
          </div>
          <div className="flex items-center gap-2">
          <button className="hero-control" onClick={() => move(-1)} aria-label={t("Өмнөх кино")}><ChevronLeft size={19} /></button>
          <span className="min-w-12 text-center text-sm tabular-nums text-white/85">{index + 1} / {count}</span>
          <button className="hero-control" onClick={() => move(1)} aria-label={t("Дараагийн кино")}><ChevronRight size={19} /></button>
          <button className="hero-control" onClick={() => setPaused(!paused)} aria-label={paused ? t("Слайд үргэлжлүүлэх") : t("Слайд түр зогсоох")}>
            {paused ? <Play size={16} /> : <Pause size={16} />}
          </button>
        </div></div>}
      </div>
    </section>
  );
}
