import { DeviceSave } from "@/components/device-list";
import HorizontalShelf from "@/components/horizontal-shelf";
import { language, pageMeta, JsonLd } from "@/i18n/seo";
import { movieTranslation } from "@/lib/movie-localization";
import { localized, origin } from "@/i18n/routing";
import { translate } from "@/i18n/messages";
import WatchlistButton from "@/components/watchlist-button";

import { T } from "@/i18n/provider";
import type { Metadata } from "next";
import { cache } from "react";
import { notFound } from "next/navigation";
import Link from "@/components/local-link";
import { UserRound } from "lucide-react";
import { MovieStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";

import MoviePlayer, { NativePlayer } from "@/components/movie-player";

import MovieSynopsis from "@/components/movie-synopsis";
import MoviePoster from "@/components/movie-poster";

export const revalidate = 900;
export function generateStaticParams() { return []; }

type Details = { params: Promise<{ slug: string; lang: string }> };
const details = cache(async (slug: string, code: string) => {
  const lang = language(code);
  const movie = await prisma.movie.findFirst({ where: { slug, status: MovieStatus.live },
    omit: { subtitleVtt: true } });
  if (!movie) notFound();
  const translation = lang === "mn" && movie.descMn ? {} : await movieTranslation(movie.tmdbId, lang);
  const title = (lang === "mn" && movie.titleMn) || translation.title || movie.titleEn;
  const summary = (lang === "mn" && movie.descMn) || translation.overview || movie.descEn || movie.descMn;
  return { movie, lang, title, summary };
});

export async function generateMetadata({ params }: Details): Promise<Metadata> {
  const { slug, lang } = await params;
  const result = await details(slug, lang);
  const label = result.title + (result.movie.year ? " (" + result.movie.year + ")" : "");
  return pageMeta(result.lang, "/kino/" + encodeURIComponent(slug), label, result.summary, result.movie.backdropUrl || result.movie.posterUrl);
}

function mediaUrl(template: string | undefined, tmdbId: number) {
  if (!template?.includes("{id}")) return null;
  try {
    const url = new URL(template.replaceAll("{id}", String(tmdbId)));
    return url.protocol === "https:" ? url.href : null;
  } catch { return null; }
}

export default async function MoviePage({ params }: Details) {
  const { slug, lang: code } = await params;
  const { movie, title, summary, lang } = await details(slug, code);
  const cast = Array.isArray(movie.cast) ? movie.cast.flatMap(person => {
    if (!person || typeof person !== "object" || Array.isArray(person) || typeof person.name !== "string") return [];
    return [{ id: String(person.id), name: person.name, role: typeof person.character === "string" ? person.character : "",
      image: typeof person.image === "string" && person.image.startsWith("https://image.tmdb.org/") ? person.image : null }];
  }) : [];
  const video = mediaUrl(process.env.AUTHORIZED_VIDEO_TEMPLATE, movie.tmdbId);
  const hasSubtitles = video && await prisma.movie.count({ where: { id: movie.id, subtitleVtt: { not: null } } });
  const similar = movie.genres.length ? await prisma.movie.findMany({
    where: { status: MovieStatus.live, id: { not: movie.id }, genres: { hasSome: movie.genres.slice(0, 2) } },
    select: { slug: true, titleEn: true, posterUrl: true, year: true },
    orderBy: [{ views: "desc" }, { createdAt: "desc" }], take: 12
  }) : [];
  const subtitle = hasSubtitles ? `/api/subtitles/${encodeURIComponent(movie.slug)}` : null;

  return <main className="min-h-screen pb-12">
    <JsonLd value={{ "@context": "https://schema.org", "@type": "Movie", name: title,
      url: origin + localized(lang, "/kino/" + encodeURIComponent(movie.slug)), description: summary || undefined,
      image: movie.posterUrl || movie.backdropUrl || undefined, duration: movie.runtime ? "PT" + movie.runtime + "M" : undefined,
      genre: movie.genres.map(g => translate(lang, g)), director: movie.directors.map(name => ({ "@type": "Person", name })),
      actor: cast.map(person => ({ "@type": "Person", name: person.name })) }}/>
    <section className="relative isolate overflow-hidden">
      {movie.backdropUrl && <>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={movie.backdropUrl} alt="" className="absolute inset-0 -z-20 h-full w-full object-cover opacity-55"/>
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#08090c] via-[#08090c]/85 to-[#08090c]/40"/>
      </>}
      <div className="mx-auto max-w-6xl px-4 py-8 md:px-8 md:py-12">
        <Link href="/" className="text-sm font-extrabold tracking-widest">KINO<span className="text-[#ff363e]">MON</span></Link>
        <div className="mt-8 grid items-end gap-6 sm:grid-cols-[170px_1fr] md:grid-cols-[230px_1fr] md:gap-10">
          <div className="w-32 sm:w-full"><MoviePoster posterUrl={movie.posterUrl} title={title}/></div>
          <div>
            <h1 className="text-3xl font-extrabold md:text-5xl">{title}</h1>
            <div className="mt-4 flex flex-wrap gap-3 text-sm text-white/80">
              {movie.year && <span>{movie.year}</span>}
              {movie.runtime && <span>{movie.runtime} <T text="мин"/></span>}
              {movie.rating !== null && <span className="font-bold text-amber-300">TMDB {movie.rating.toFixed(1)} / 10</span>}
              {movie.quality && <span>{movie.quality}</span>}
            </div>
            {movie.genres.length > 0 && <ul className="mt-4 flex flex-wrap gap-2">{movie.genres.map(genre =>
              <li key={genre} className="rounded-full border border-white/20 px-3 py-1 text-xs"><T text={genre}/></li>)}</ul>}
            {title !== movie.titleEn && <p lang="en" className="mt-2 text-sm text-white/60">{movie.titleEn}</p>}
            {summary && summary !== movie.descEn && (lang === "mn" || summary !== movie.descMn) ? <p lang={lang} className="mt-5 max-w-3xl whitespace-pre-line text-sm leading-7 text-white/80">{summary}</p> :
            <MovieSynopsis key={movie.slug} slug={movie.slug} english={movie.descEn} mongolian={movie.descMn}
              inline={Boolean(process.env.GOOGLE_TRANSLATE_SCRIPT_URL && process.env.GOOGLE_TRANSLATE_SCRIPT_TOKEN)}/>}
            {process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ? <div className="mt-4"><WatchlistButton id={String(movie.tmdbId)} title={title} poster={movie.posterUrl ?? undefined}/></div> : <DeviceSave slug={slug} title={title}/> }
            {movie.directors.length > 0 && <p className="mt-4 text-sm text-white/70"><strong className="text-white"><T text="Найруулагч"/></strong> · {movie.directors.join(", ")}</p>}
          </div>
        </div>
      </div>
    </section>
    <div className="mx-auto max-w-6xl px-4 md:px-8">
      <div className="mt-6">
        {video ? (
          <NativePlayer src={video} subtitle={subtitle} title={title} slug={slug}/>
        ) : <MoviePlayer poster={movie.backdropUrl} tmdbId={movie.tmdbId} embedUrl={movie.embedUrl} title={title}/>}
      </div>
      {cast.length > 0 && <section className="mt-10">
        <h2 className="mb-4 text-xl font-extrabold"><T text="Жүжигчид"/></h2>
        <ul className="flex gap-3 overflow-x-auto pb-3">
          {cast.map((person, index) => <li key={`${person.id}-${index}`} className="w-32 shrink-0 overflow-hidden rounded-xl border border-white/10 bg-[#111319]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {person.image ? <img src={person.image} alt="" loading="lazy" className="aspect-[2/3] w-full object-cover"/> :
              <div className="grid aspect-[2/3] place-items-center bg-white/5 text-white/30"><UserRound aria-hidden="true"/></div>}
            <div className="p-2.5"><p className="text-sm font-bold">{person.name}</p><p className="mt-1 text-xs text-white/55">{person.role}</p></div>
          </li>)}
        </ul>
      </section>}
      {similar.length > 0 && <div className="mt-12"><HorizontalShelf title="Төстэй кино">
        {similar.map(row => <li key={row.slug}><Link href={`/kino/${row.slug}`}>
          <MoviePoster posterUrl={row.posterUrl} year={row.year} title={row.titleEn}/>
          <h3 className="mt-2 text-sm font-bold">{row.titleEn}</h3>
        </Link></li>)}
      </HorizontalShelf></div>}
      {movie.descSource && <p className="mt-6 text-xs text-white/50"><T text="Эх сурвалж ·"/> <a href={movie.descSource} target="_blank" rel="noreferrer" className="underline">TMDB</a></p>}
    </div>
  </main>;
}
