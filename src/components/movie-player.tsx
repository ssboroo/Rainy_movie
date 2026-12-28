"use client";

import { useEffect, useRef, useState } from "react";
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
type Source = "primary" | "backup";
const backupUrl = (id: number) => `https://bingeapi.st/embed/movie/${encodeURIComponent(String(id))}`;

export default function MoviePlayer({ tmdbId, embedUrl, title }: Props) {
  const { t } = useLocale();
  const [source, setSource] = useState<Source>("primary");
  const [failed, setFailed] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const scrollPosition = useRef(0);

  function clearTimer() { if (timer.current) clearTimeout(timer.current); timer.current = null; }
  function startWatchdog() {
    clearTimer();
    timer.current = setTimeout(() => {
      setSource(current => current === "primary" ? "backup" : current);
      if (source === "backup") setFailed(true);
    }, 4000);
  }
  function switchSource(next: Source) {
    clearTimer();
    setFailed(false);
    setSource(next);
    startWatchdog();
  }
  useEffect(() => {
    scrollPosition.current = window.scrollY;
    startWatchdog();
    return () => { clearTimer(); };
  // A new iframe is mounted when the selected source changes.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [source]);

  function closeError() { window.scrollTo({ top: scrollPosition.current, behavior: "instant" }); }
  const src = source === "primary" ? embedUrl : backupUrl(tmdbId);

  return <section className="w-full">
    <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
      <p className="text-xs uppercase tracking-[.18em] text-white/45">{t("Тоглуулах сервер")}</p>
      <div className="flex gap-2">
        <button onClick={() => switchSource("primary")} aria-pressed={source === "primary"} className={`rounded-md border px-3 py-2 text-xs ${source === "primary" ? "border-[#e50914] bg-[#e50914]/15 text-white" : "border-white/15 text-white/55"}`}>{t("Үндсэн сервер")}</button>
        <button onClick={() => switchSource("backup")} aria-pressed={source === "backup"} className={`rounded-md border px-3 py-2 text-xs ${source === "backup" ? "border-[#e50914] bg-[#e50914]/15 text-white" : "border-white/15 text-white/55"}`}>{t("Нөөц сервер")}</button>
      </div>
    </div>
    <FullscreenPlayer>
    {failed ? <div className="flex h-full flex-col items-center justify-center gap-4 rounded-xl border border-white/10 bg-[#111319] p-6 text-center"><p>{t("Видео тоглуулах сервер холбогдсонгүй.")}</p><button onClick={() => { setFailed(false); switchSource(source === "primary" ? "backup" : "primary"); }} className="rounded-md bg-[#e50914] px-5 py-3 text-sm font-bold">{t("Нөгөө серверээр оролдох")}</button><button onClick={closeError} className="text-xs text-white/45">{t("Хуудасны байрлалыг хадгалах")}</button></div> :
        <iframe key={source} src={src} title={title} className="h-full w-full" allow="autoplay; fullscreen; encrypted-media; picture-in-picture" sandbox="allow-scripts allow-same-origin allow-presentation" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" onLoad={clearTimer} onError={() => { if (source === "primary") switchSource("backup"); else setFailed(true); }}/>
    }
    </FullscreenPlayer>
  </section>;
}
