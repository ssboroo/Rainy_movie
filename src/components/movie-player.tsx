"use client";

import { useEffect, useRef, useState } from "react";
import { Play, RotateCcw } from "lucide-react";
import { useLocale } from "@/i18n/provider";
import FullscreenPlayer from "@/components/fullscreen-player";

function track(event: string, source: string) {
  const analytics = window as Window & { gtag?: (...args: unknown[]) => void };
  analytics.gtag?.("event", event, { player_source: source });
}
function countPlay(slug: string) {
  const key = "kinomon.play." + slug;
  try {
    if (sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, "1");
  } catch {}
  void fetch("/api/movies/" + encodeURIComponent(slug) + "/view", { method: "POST", keepalive: true }).catch(() => {});
}

export function NativePlayer({ src, title, slug, subtitle }: {
  src: string; title: string; slug: string; subtitle: string | null;
}) {
  const { t } = useLocale();
  const [failed, setFailed] = useState(false);
  const ref = useRef<HTMLVideoElement>(null);
  const started = useRef(false);
  const positionKey = "kinomon.resume." + slug;
  const last = useRef(0);
  return <FullscreenPlayer>
    <video ref={ref} controls playsInline preload="metadata" src={src} aria-label={title}
      className="h-full w-full bg-black object-contain"
      onLoadedMetadata={event => {
        const video = event.currentTarget;
        try {
          const saved = Number(localStorage.getItem(positionKey));
          if (saved > 5 && saved < video.duration - 10) video.currentTime = saved;
        } catch {}
      }}
      onPlaying={() => {
        setFailed(false);
        if (started.current) return;
        started.current = true;
        track("video_start", "native");
        countPlay(slug);
      }}
      onTimeUpdate={event => {
        const time = event.currentTarget.currentTime;
        if (Math.abs(time - last.current) < 5) return;
        last.current = time;
        try { localStorage.setItem(positionKey, String(Math.floor(time))); } catch {}
      }}
      onEnded={() => {
        track("video_complete", "native");
        try { localStorage.removeItem(positionKey); } catch {}
      }}
      onError={() => { setFailed(true); track("player_error", "native"); }}>
      {subtitle && <track kind="subtitles" src={subtitle} srcLang="mn" label="Монгол" default/>}
    </video>
    {failed && <button className="absolute inset-0 m-auto h-fit w-fit rounded-xl bg-red-700 px-5 py-3"
      onClick={() => { setFailed(false); ref.current?.load(); }}>{t("Дахин оролдох")}</button>}
  </FullscreenPlayer>;
}

type Props = { tmdbId: number; embedUrl: string; title: string; poster?: string | null };
export default function MoviePlayer({ tmdbId, embedUrl, title, poster }: Props) {
  const { t } = useLocale();
  const [source, setSource] = useState<"primary" | "backup">("primary");
  const [phase, setPhase] = useState<"idle" | "loading" | "slow" | "loaded" | "failed">("idle");
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (phase !== "loading") return;
    const timer = setTimeout(() => { setPhase("slow"); track("player_slow", source); }, 12000);
    return () => clearTimeout(timer);
  }, [attempt, phase, source]);

  function start(next: typeof source) {
    track(phase === "idle" ? "embed_requested" : next === source ? "embed_retry" : "embed_switch", next);
    setSource(next);
    setAttempt(value => value + 1);
    setPhase("loading");
  }
  const src = source === "primary" ? embedUrl : "https://bingeapi.st/embed/movie/" + tmdbId;
  return <section className="w-full">
    <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
      <p className="text-sm font-bold text-white/70">{t("Тоглуулах сервер")}</p>
      <div className="flex flex-wrap gap-2">
        {(["primary","backup"] as const).map(name => <button key={name} type="button" aria-pressed={name === source}
          onClick={() => { if (name !== source || phase === "idle") start(name); }}
          className="rounded-full border border-white/20 px-4 py-2 text-sm aria-pressed:border-red-500 aria-pressed:bg-red-500/15">
          {t(name === "primary" ? "Үндсэн сервер" : "Нөөц сервер")}</button>)}
        {phase !== "idle" && <button type="button" className="rounded-full border border-white/20 px-3"
          aria-label={t("Дахин оролдох")} onClick={() => start(source)}><RotateCcw size={16}/></button>}
      </div>
    </div>
    {(phase === "slow" || phase === "failed") && <div role="status" className="mb-3 flex flex-wrap gap-3 text-sm">
      {t(phase === "failed" ? "Видео тоглуулах сервер холбогдсонгүй." : "Удаан ачаалж байна…")}
      <button className="underline" onClick={() => start(source === "primary" ? "backup" : "primary")}>{t("Нөгөө серверээр оролдох")}</button>
    </div>}
    <FullscreenPlayer>
      {phase === "idle" || phase === "failed" ? <button type="button" onClick={() => start(source)}
        className="relative grid h-full w-full place-items-center overflow-hidden bg-zinc-950">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {poster && <img src={poster} loading="lazy" className="absolute inset-0 h-full w-full object-cover opacity-40" alt=""/>}
        <span className="relative flex items-center gap-2 rounded-full bg-[#e50914] px-6 py-3 font-bold">
          <Play fill="currentColor" size={18}/>{t(phase === "idle" ? "Кино үзэх" : "Дахин оролдох")}</span></button> :
        <iframe key={attempt} src={src} title={title} className="h-full w-full"
          allow="autoplay; fullscreen; encrypted-media; picture-in-picture" sandbox="allow-scripts allow-same-origin allow-presentation"
          allowFullScreen referrerPolicy="strict-origin-when-cross-origin"
          onLoad={() => { setPhase("loaded"); track("embed_loaded", source); }}
          onError={() => { setPhase("failed"); track("player_error", source); }}/>}
    </FullscreenPlayer>
  </section>;
}
