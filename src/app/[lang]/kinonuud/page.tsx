import { pageMeta, language, type PageLanguage } from "@/i18n/seo";
import { translate } from "@/i18n/messages";
import { unstable_cache } from "next/cache";
import { once } from "@/lib/runtime-controls";
type Filters = { searchParams: Promise<{ genre?: string; page?: string; year?: string }> };
export async function generateMetadata({ params, searchParams }: PageLanguage & Filters) {
  const lang = language((await params).lang);
  const { genre, year, page } = await searchParams;
  const query = new URLSearchParams();
  if (genre && Object.hasOwn(movieGenres, genre)) query.set("genre", genre);
  if (catalogYear(year)) query.set("year", String(catalogYear(year)));
  if (Number.isSafeInteger(Number(page)) && Number(page) > 1) query.set("page", String(Math.min(10000, Number(page))));
  const title = [translate(lang, movieGenres[query.get("genre") || ""] || "Бүх кино"), query.get("year"), query.get("page")].filter(Boolean).join(" · ");
  return pageMeta(lang, "/kinonuud" + (query.size ? "?" + query : ""), title);
}
import { T, LocalNav } from "@/i18n/provider";
import Link from "@/components/local-link";
import MoviePoster from "@/components/movie-poster";
import { catalogYear, catalogYears } from "@/lib/catalog-year";
import { movieGenres } from "@/lib/movie-genres";
import { prisma } from "@/lib/prisma";

const pageSize = 36;

function loadMovies(page: number, genre: string, year: number | undefined) {
  return prisma.movie.findMany({
    where: { status: "live", year, ...(genre ? { genres: { has: movieGenres[genre] } } : {}) },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    skip: (page - 1) * pageSize, take: pageSize + 1,
    select: { id: true, titleEn: true, slug: true, tmdbId: true, year: true, posterUrl: true }
  });
}
const loadFirstPage = unstable_cache(() => loadMovies(1, "", undefined), ["movie-catalog-first-page"], {
  revalidate: 60
});

export default async function MoviesPage({ searchParams, params }: PageLanguage & Filters) {
  const { lang } = await params;
  const search = await searchParams;
  const genre = typeof search.genre === "string" && Object.hasOwn(movieGenres, search.genre) ? search.genre : "";
  const year = catalogYear(search.year);
  const requested = Number(search.page ?? 1);
  const page = Number.isSafeInteger(requested) && requested > 0 ? Math.min(requested, 10_000) : 1;
  const movies = await once(`movie-catalog:${page}:${genre}:${year ?? ""}`,
    () => page === 1 && !genre && year === undefined ? loadFirstPage() : loadMovies(page, genre, year)
  ).catch((error: unknown) => {
    console.error("Movie catalog unavailable", error instanceof Error ? error.name : typeof error);
    return null;
  });
  function pageLink(next: number) {
    return `/kinonuud?page=${next}${genre ? `&genre=${genre}` : ""}${year ? `&year=${year}` : ""}`;
  }

  return <main className="mx-auto min-h-screen max-w-[1440px] px-4 py-8 md:px-8">
    <h1 className="text-3xl font-extrabold"><T text={genre ? movieGenres[genre] : "Бүх кино"}/></h1>
    <form action={`/${lang}/kinonuud`} className="my-6 flex flex-wrap items-end gap-3 rounded-xl border border-white/10 bg-[#111319] p-4">
      <label className="grid gap-1.5 text-sm" htmlFor="movie-genre"><T text="Төрөл"/></label>
      <select id="movie-genre" name="genre" defaultValue={genre} className="rounded-lg border border-white/15 bg-[#08090c] p-2.5 text-sm">
        <option value=""><T text="Бүх төрөл"/></option>
        {Object.entries(movieGenres).map(([key, title]) => <option key={key} value={key}><T text={title}/></option>)}
      </select>
      <label className="grid gap-1.5 text-sm" htmlFor="movie-year"><T text="Он"/></label>
      <select id="movie-year" name="year" defaultValue={year ?? ""} className="rounded-lg border border-white/15 bg-[#08090c] p-2.5 text-sm">
        <option value=""><T text="Бүх он"/></option>
        {catalogYears.map(value => <option key={value} value={value}>{value}</option>)}
      </select>
      <button className="rounded-lg bg-[#e50914] px-5 py-2.5 text-sm font-bold"><T text="Шүүх"/></button>
      {(genre || year) && <Link href="/kinonuud" className="px-2 py-2.5 text-sm text-white/70"><T text="Шүүлт цэвэрлэх"/></Link>}
    </form>
    <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
      {movies?.slice(0, pageSize).map(movie => <li key={movie.id}><Link prefetch={false} href={`/kino/${movie.slug}`} className="group block">
        <MoviePoster posterUrl={movie.posterUrl} title={movie.titleEn} year={movie.year}/>
        <h2 className="mt-2 line-clamp-2 text-sm font-bold group-hover:text-red-400">{movie.titleEn}</h2>
      </Link></li>)}
    </ul>
    {movies?.length === 0 && <p className="py-10 text-white/70"><T text="Энэ хуудсанд кино олдсонгүй."/></p>}
    {!movies && <div role="status" className="py-10 text-white/70">
      <p><T text="Киноны жагсаалтыг түр ачаалж чадсангүй."/></p>
      <form action={`/${lang}/kinonuud`} className="mt-2">
        <input type="hidden" name="page" value={page}/>
        {genre && <input type="hidden" name="genre" value={genre}/>}
        {year && <input type="hidden" name="year" value={year}/>}
        <button className="underline"><T text="Дахин ачаалах"/></button>
      </form>
    </div>}
    <LocalNav aria-label="Киноны хуудас" className="mt-8 flex items-center justify-center gap-5 text-sm">
      {page > 1 && <Link href={pageLink(page - 1)}><T text="← Өмнөх"/></Link>}
      <span><T text="{n}-р хуудас" count={page}/></span>
      {movies && movies.length > pageSize && page < 10_000 && <Link href={pageLink(page + 1)}><T text="Дараах →"/></Link>}
    </LocalNav>
  </main>;
}
