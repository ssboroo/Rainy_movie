import { Suspense } from "react";
import { UpcomingShelf } from "@/components/upcoming";
import { localeTags } from "@/i18n/routing";
import type { Locale } from "@/i18n/messages";
import { T, SearchInput } from "@/i18n/provider";
import { language, section, type PageLanguage, JsonLd } from "@/i18n/seo";
import { Search } from "lucide-react";
import { once } from "@/lib/runtime-controls";
import Link from "@/components/local-link";
import { prisma } from "@/lib/prisma";
import { MovieStatus, Prisma } from "@prisma/client";
import MovieHero from "@/components/movie-hero";
import HorizontalShelf from "@/components/horizontal-shelf";
import MoviePoster from "@/components/movie-poster";
import { discoverTv, tvImage } from "@/lib/tv-catalog";
import { getRecentFeaturedMovies } from "@/lib/catalog";
import { movieGenres } from "@/lib/movie-genres";

export const generateMetadata = section("/", "Киноны сан");
export const revalidate = 120;
export function generateStaticParams() { return []; }

const cardFields = { id: true, tmdbId: true, slug: true, titleEn: true, year: true, posterUrl: true } as const;
const newest = [{ createdAt: "desc" }, { id: "desc" }] as const;
const live = { status: MovieStatus.live };

async function featuredMovies(lang: Locale) {
  const labels = await getRecentFeaturedMovies(localeTags[lang]);
  const tmdbIds = [...labels.keys()];
  const fields = { slug: true, titleEn: true, rating: true, runtime: true, descMn: true, descEn: true, backdropUrl: true, year: true, genres: true } as const;
  if (tmdbIds.length) {
    const matches = await prisma.movie.findMany({
      where: { ...live, tmdbId: { in: tmdbIds }, backdropUrl: { not: null } },
      select: { ...fields, ...cardFields }
    });
    const byId = new Map(matches.map(movie => [movie.tmdbId, movie]));
    const ordered = tmdbIds.flatMap(id => {
      const movie = byId.get(id);
      if (!movie) return [];
      const text = labels.get(id);
      return [{ ...movie, titleEn: text?.title || movie.titleEn,
        descEn: lang === "mn" ? movie.descEn : text?.overview || movie.descEn,
        descMn: lang === "mn" ? movie.descMn || text?.overview || null : movie.descMn }];
    });
    if (ordered.length) return ordered.slice(0, 16);
  }
  const year = new Date().getUTCFullYear();
  return prisma.movie.findMany({
    where: { ...live, year: { gte: year - 1, lte: year }, backdropUrl: { not: null } },
    orderBy: [{ year: "desc" }, ...newest], take: 16, select: { ...fields, ...cardFields }
  });
}

async function loadMovieShelves(lang: Locale) {
  const [recent, popular, featured, movieCount] = await Promise.all([
    prisma.movie.findMany({ where: live, orderBy: [...newest], take: 24, select: cardFields }),
    prisma.movie.findMany({ where: live, orderBy: [{ views: "desc" }, ...newest], take: 16, select: cardFields }),
    featuredMovies(lang),
    prisma.movie.count({ where: live })
  ]);

  type Card = (typeof recent)[number];
  const genreRows = await prisma.$queryRaw<(Card & { genre: string })[]> `
    SELECT shelf.genre, movie.id, movie."tmdbId", movie.slug, movie."titleEn", movie.year, movie."posterUrl"
    FROM unnest(ARRAY[${Prisma.join(Object.values(movieGenres))}]::text[]) AS shelf(genre)
    CROSS JOIN LATERAL (
      SELECT id, "tmdbId", slug, "titleEn", year, "posterUrl", "createdAt"
      FROM "Movie"
      WHERE status = 'live' AND shelf.genre = ANY(genres)
      ORDER BY "createdAt" DESC, id DESC LIMIT 16
    ) AS movie
    ORDER BY shelf.genre, movie."createdAt" DESC, movie.id DESC
  `;
  const categories = Object.entries(movieGenres).map(([key, genre]) => ({
    key, genre, movies: genreRows.filter(movie => movie.genre === genre)
  }));
  const current = new Date().getUTCFullYear();
  const recentReleases = await Promise.all([current, current - 1].map(async year => ({
    year, movies: await prisma.movie.findMany({ where: { ...live, year }, orderBy: [...newest], take: 16, select: cardFields })
  })));
  return { recent, popular, featured, categories, movieCount, recentReleases };
}

export default async function HomePage({ params }: PageLanguage) {
  const lang = language((await params).lang);
  return <Suspense fallback={<main className="mx-auto min-h-screen max-w-[1440px] px-4 py-10 md:px-8">
    <h1 className="text-4xl font-extrabold"><T text="Киноны сан"/></h1>
    <Link href="/kinonuud" prefetch={false} className="mt-5 inline-block rounded-lg bg-[#e50914] px-5 py-2.5 font-bold"><T text="Бүх кино"/></Link>
    <p role="status" className="mt-4 text-sm text-white/65"><T text="Кино ачаалж байна..."/></p>
  </main>}><HomeCatalog lang={lang}/></Suspense>;
}

async function TelevisionShelves({ lang }: { lang: Locale }) {
  const [series, shows] = await once("home-television:" + lang, () => Promise.all([
    discoverTv("series", { lang, genre: "", country: "", page: 1, sort: "popular" }).catch(() => null),
    discoverTv("show", { lang, genre: "", country: "", page: 1, sort: "popular" }).catch(() => null)
  ]));
  return <>{([{ key: "/series", title: "Цуврал", catalog: series }, { key: "/tv-show", title: "ТВ шоу", catalog: shows }]).map(({ key, title, catalog }) =>
        Boolean(catalog?.results.length) && <HorizontalShelf key={key} title={title} href={key}>
          {catalog?.results.map(item => {
            const poster = tvImage(item.poster_path);
            return <li key={item.id}><Link prefetch={false} href={`/series/${item.id}`} className="group block">
              <div className="grid aspect-[2/3] place-items-center overflow-hidden rounded-xl bg-[#15171d]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {poster ? <img src={poster} alt="" loading="lazy" className="h-full w-full object-cover"/> : <span className="p-3 text-sm text-white/55">{item.name}</span>}
              </div>
              <h3 className="mt-2 line-clamp-2 text-sm font-bold group-hover:text-red-400">{item.name}</h3>
            </Link></li>;
          })}
        </HorizontalShelf>)}</>;
}

async function HomeCatalog({ lang }: { lang: Locale }) {
  const catalog = await once("movie-shelves:" + lang, () => loadMovieShelves(lang)).catch((error: unknown) => {
    console.error("Home movie catalog unavailable", error instanceof Error ? error.name : typeof error);
    throw error;
  });
  const { recent, popular, featured, categories, movieCount, recentReleases } = catalog ?? {
    recent: [], popular: [], featured: [], categories: [], movieCount: 0, recentReleases: []
  };
  const movieCards = (movies: typeof recent, ranked = false) => movies.map((movie, i) => <li key={movie.id} className="relative">
    {ranked && <span className="rank-number">{i + 1}</span>}
    <Link prefetch={false} href={`/kino/${movie.slug}`} className="group block">
      <MoviePoster posterUrl={movie.posterUrl} title={movie.titleEn} year={movie.year}/>
      <h3 className="mt-2 line-clamp-2 text-sm font-bold group-hover:text-red-400">{movie.titleEn}</h3>
      {movie.year && <p className="mt-1 text-xs text-white/55">{movie.year}</p>}
    </Link>
  </li>);
  const slides = featured.slice(0, 6).flatMap(movie => movie.backdropUrl ? [{
    slug: movie.slug, title: movie.titleEn, image: movie.backdropUrl,
    rating: movie.rating, runtime: movie.runtime, description: movie.descMn?.slice(0,380) ?? null, english: movie.descEn?.slice(0, 380), year: movie.year, genres: movie.genres
  }] : []);
  return <main className="min-h-screen pb-20">
    <JsonLd value={{ "@context":"https://schema.org", "@type":"WebSite", name:"KINOMON", url:"https://kinomon.cc/" + lang, inLanguage:lang }}/>
    <MovieHero slides={slides}/>
    <div className="relative z-10 mx-auto max-w-[1440px] px-4 pb-8 md:px-8">
      {!slides.length && <h1 className="my-8 text-4xl font-extrabold"><T text="Киноны сан"/></h1>}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 py-5">
      <Link href="/kinonuud" className="flex items-center gap-3 text-sm font-bold text-white/75"><span className="h-5 w-1 rounded-full bg-red-500"/><T text="Нийт {n} кино" count={movieCount}/></Link>
      <form action={`/${lang}/search`} className="flex w-full items-center gap-3 rounded-full border border-white/15 bg-white/5 py-1 pl-4 pr-1 focus-within:border-red-400 sm:max-w-md"><Search size={18} className="text-white/60"/>
        <SearchInput name="q" aria-label="Киноны нэр" placeholder="Киноны нэрээр хайх" className="min-w-0 flex-1 bg-transparent py-2 text-sm outline-none"/>
        <button className="rounded-full bg-white px-5 py-2 text-sm font-bold text-black"><T text="Хайх"/></button>
      </form>
      </div>
      <div className="shelf-rail flex gap-2 overflow-x-auto pt-5">
        {Object.entries(movieGenres).map(([key,name]) => <Link key={key} href={`/kinonuud?genre=${key}`} className="shrink-0 rounded-full border border-white/15 px-4 py-2 text-sm hover:border-red-400 hover:bg-white/5"><T text={name}/></Link>)}
      </div>
    </div>
    <div className="mx-auto grid max-w-[1440px] gap-9 px-4 md:px-8">
      {featured.length > 0 && <HorizontalShelf title="Тренд кино">{movieCards(featured)}</HorizontalShelf>}
      <Suspense fallback={null}><UpcomingShelf lang={lang} /></Suspense>
      {recent.length > 0 && <HorizontalShelf title="Шинээр нэмэгдсэн кино" href="/kinonuud">{movieCards(recent)}</HorizontalShelf>}
      {recentReleases.map(({ year, movies }) => movies.length > 0 &&
        <HorizontalShelf key={year} title={`${year} оны кино`} href={`/kinonuud?year=${year}`}>{movieCards(movies)}</HorizontalShelf>)}
      {popular.length > 0 && <HorizontalShelf title="Их үзсэн" href="/iluu-uzsen">{movieCards(popular.slice(0,10), true)}</HorizontalShelf>}
      {categories.map(({ key, genre, movies }) => movies.length > 0 &&
        <HorizontalShelf key={key} title={genre} href={`/kinonuud?genre=${key}`}>{movieCards(movies)}</HorizontalShelf>)}
      <Suspense fallback={null}><TelevisionShelves lang={lang}/></Suspense>
      {!catalog ? <div role="status" className="text-sm text-white/65"><p><T text="Киноны жагсаалтыг түр ачаалж чадсангүй."/></p><form action="/"><button className="mt-2 underline"><T text="Дахин ачаалах"/></button></form></div> :
        !recent.length && <p className="text-sm text-white/65"><T text="Одоогоор кино нэмэгдээгүй байна."/></p>}
    </div>
  </main>;
}
