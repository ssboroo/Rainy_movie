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
const vidluxKey = process.env.NEXT_PUBLIC_VIDLUX_EMBED_KEY;
const servers = [
  { enabled: true, url: (id: number) => `https://bingeapi.st/embed/movie/${id}` },
  { enabled: true, url: (_id: number, stored: string) => stored },
  { enabled: true, url: (id: number) => `https://nhdapi.st/embed/movie/${id}?autoplay=false` },
  { enabled: !!vidluxKey, url: (id: number) => `https://vidlux.site/embed/movie/${id}?key=${encodeURIComponent(vidluxKey || "")}` },
  { enabled: process.env.NEXT_PUBLIC_VIDNEST_AD_FREE === "true", url: (id: number) => `https://vidnest.fun/movie/${id}` },
  { enabled: process.env.NEXT_PUBLIC_VIDFAST_AD_FREE === "true", url: (id: number) => `https://player.vidfast.vc/movie/${id}` },
];
type Source = number;
function nextServer(index: number) {
  for (let offset = 1; offset < servers.length; offset++) {
    const next = (index + offset) % servers.length;
    if (servers[next].enabled) return next;
  }
  return index;
}
type Playback = { source: Source; attempt: number; fallback: number; phase: "loading" | "loaded" | "failed" };

export default function MoviePlayer({ tmdbId, embedUrl, title }: Props) {
  const { t } = useLocale();
  const [player, setPlayer] = useState<Playback>({
    source: 0, attempt: 0, fallback: servers.filter(s => s.enabled).length - 1, phase: "loading"
  });
  const { source, attempt, phase } = player;
  const src = servers[source].url(tmdbId, embedUrl);

  function failover(current: Playback): Playback {
    if (!current.fallback) return { ...current, phase: "failed" };
    return {
      source: nextServer(current.source),
      attempt: current.attempt + 1,
      fallback: current.fallback - 1,
      phase: "loading"
    };
  }

  useEffect(() => {
    if (phase !== "loading") return;
    const timer = window.setTimeout(() => {
      setPlayer(current => current.attempt === attempt && current.phase === "loading" ? failover(current) : current);
    }, 9000);
    return () => window.clearTimeout(timer);
  }, [attempt, phase]);

  function start(next: Source) {
    setPlayer(current => ({ source: next, attempt: current.attempt + 1, fallback: servers.filter(s => s.enabled).length - 1, phase: "loading" }));
  }

  return <section className="w-full">
    <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
      <p className="text-xs uppercase tracking-[.18em] text-white/60">{t("Тоглуулах сервер")}</p>
      <div className="flex flex-wrap gap-2">
        {servers.map((server, name) => server.enabled && <button key={name} type="button"
          onClick={() => start(name)} aria-pressed={source === name}
          className="rounded-md border border-white/15 px-3 py-2 text-xs aria-pressed:border-red-500 aria-pressed:bg-red-500/15">
          Player {name + 1}
        </button>)}
        <button type="button" onClick={() => start(source)}
          className="rounded-md border border-white/15 px-3 py-2 text-xs">{t("Дахин оролдох")}</button>
      </div>
    </div>
    {phase === "loading" && <p role="status" className="mb-2 text-sm text-white/65">{t("Кино ачаалж байна...")}</p>}
    <FullscreenPlayer>
      {phase === "failed" ?
        <div role="status" className="grid h-full place-content-center gap-4 rounded-xl bg-[#111319] p-6 text-center">
          <p>{t("Видео тоглуулах сервер холбогдсонгүй.")}</p>
          <button type="button" onClick={() => start(nextServer(source))}
            className="rounded-md bg-[#bc0810] px-5 py-3 text-sm font-bold">{t("Нөгөө серверээр оролдох")}</button>
        </div> :
        <iframe key={attempt} src={src} title={title} className="h-full w-full"
          allow="autoplay; fullscreen; encrypted-media; picture-in-picture"
          sandbox="allow-scripts allow-same-origin allow-presentation" allowFullScreen referrerPolicy="strict-origin-when-cross-origin"
          onLoad={() => setPlayer(current => current.attempt === attempt && current.phase === "loading" ? { ...current, phase: "loaded" } : current)}
          onError={() => setPlayer(current => current.attempt === attempt ? failover(current) : current)}/>}
    </FullscreenPlayer>
  </section>;
}
