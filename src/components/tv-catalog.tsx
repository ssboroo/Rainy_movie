import type { Locale } from "@/i18n/messages";
import { T, LocalNav } from "@/i18n/provider";
import Link from "@/components/local-link";
import { Clapperboard, ChevronLeft, ChevronRight } from "lucide-react";
import { catalogYear, catalogYears } from "@/lib/catalog-year";
import { discoverTv, seriesGenres, showGenres, tvCountries, tvImage } from "@/lib/tv-catalog";

export type TvSearch = { genre?: string; country?: string; page?: string; sort?: string; year?: string };

export default async function TvCatalog({ kind, search, lang }: { lang: Locale; kind: "series" | "show"; search: TvSearch }) {
  const path = kind === "series" ? "/series" : "/tv-show";
  const title = kind === "series" ? "Цуврал" : "ТВ шоу";
  const genres: Record<string, string> = kind === "series" ? seriesGenres : showGenres;
  const genre = typeof search.genre === "string" && Object.hasOwn(genres, search.genre) ? search.genre : "";
  const country = typeof search.country === "string" && Object.hasOwn(tvCountries, search.country) ? search.country : "";
  const year = catalogYear(search.year);
  const sort = search.sort === "latest" ? "latest" : "popular";
  const requested = Number(search.page ?? 1);
  const page = Number.isSafeInteger(requested) && requested > 0 ? Math.min(requested, 500) : 1;
  const catalog = await discoverTv(kind, { lang, genre, country, sort, page, year }).catch(() => null);

  function href(nextPage: number) {
    const query = new URLSearchParams({ page: String(nextPage), sort });
    if (genre) query.set("genre", genre);
    if (country) query.set("country", country);
    if (year) query.set("year", String(year));
    return `${path}?${query}`;
  }

  return <main className="mx-auto min-h-screen max-w-[1440px] px-4 py-8 md:px-8 md:py-12">
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <h1 className="text-3xl font-extrabold md:text-5xl"><T text={title}/></h1>
      <div className="flex gap-2">
        {([["/series", "Цуврал"], ["/tv-show", "ТВ шоу"]] as const).map(([url, label]) =>
          <Link key={url} href={url} aria-current={path === url ? "page" : undefined}
            className={`rounded-full px-4 py-2 text-sm font-bold ${path === url ? "bg-[#e50914] text-white" : "bg-white/10 hover:bg-white/15"}`}><T text={label}/></Link>)}
      </div>
    </div>
    <form action={`/${lang}${path}`} className="mb-8 grid gap-3 rounded-xl border border-white/10 bg-[#111319] p-4 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_1fr_auto] sm:items-end">
      <label className="grid gap-1.5 text-sm"><T text="Төрөл"/>
        <select name="genre" defaultValue={genre} className="rounded-lg border border-white/15 bg-[#08090c] px-3 py-2.5">
          <option value=""><T text="Бүх төрөл"/></option>
          {Object.entries(genres).map(([id, label]) => <option key={id} value={id}><T text={label}/></option>)}
        </select>
      </label>
      <label className="grid gap-1.5 text-sm"><T text="Улс"/>
        <select name="country" defaultValue={country} className="rounded-lg border border-white/15 bg-[#08090c] px-3 py-2.5">
          <option value=""><T text="Бүх улс"/></option>
          {Object.entries(tvCountries).map(([id, label]) => <option key={id} value={id}><T text={label}/></option>)}
        </select>
      </label>
      <div className="grid gap-1.5 text-sm">
        <label htmlFor="tv-year"><T text="Анх гарсан он"/></label>
        <select id="tv-year" name="year" defaultValue={year ?? ""} className="rounded-lg border border-white/15 bg-[#08090c] px-3 py-2.5">
          <option value=""><T text="Бүх он"/></option>
          {catalogYears.map(value => <option key={value} value={value}>{value}</option>)}
        </select>
      </div>
      <label className="grid gap-1.5 text-sm"><T text="Эрэмбэ"/>
        <select name="sort" defaultValue={sort} className="rounded-lg border border-white/15 bg-[#08090c] px-3 py-2.5">
          <option value="popular"><T text="Алдартай"/></option><option value="latest"><T text="Шинэ"/></option>
        </select>
      </label>
      <button className="rounded-lg bg-[#e50914] px-5 py-2.5 text-sm font-bold"><T text="Шүүх"/></button>
    </form>
    {!catalog ? <p role="status" className="py-10 text-white/70"><T text="Каталог түр ачаалсангүй. Дахин оролдоно уу."/></p> :
      !catalog.results.length ? <p className="py-10 text-white/70"><T text="Энэ шүүлтэд тохирох бүтээл олдсонгүй."/></p> :
      <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
        {catalog.results.map(item => {
          const poster = tvImage(item.poster_path);
          return <li key={item.id} className="min-w-0"><Link href={`/series/${item.id}`} className="group block">
            <div className="grid aspect-[2/3] place-items-center overflow-hidden rounded-xl bg-[#15171d]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {poster ? <img src={poster} alt="" loading="lazy" className="h-full w-full object-cover transition group-hover:scale-105"/> :
                <Clapperboard aria-hidden="true" className="text-white/40"/>}
            </div>
            <h2 className="mt-2 line-clamp-2 font-bold group-hover:text-red-400">{item.name}</h2>
            <p className="mt-1 text-xs text-white/55">{item.first_air_date?.slice(0, 4)}</p>
          </Link></li>;
        })}
      </ul>}
    {catalog && catalog.total_pages > 1 && <LocalNav aria-label="Каталогийн хуудас" className="mt-8 flex flex-wrap items-center justify-center gap-4 text-sm">
      {page > 1 && <Link href={href(page - 1)} className="flex items-center gap-1 rounded-lg border border-white/20 p-2"><ChevronLeft size={16}/><T text="Өмнөх"/></Link>}
      <span>{page} / {Math.min(catalog.total_pages, 500)}</span>
      {page < Math.min(catalog.total_pages, 500) && <Link href={href(page + 1)} className="flex items-center gap-1 rounded-lg border border-white/20 p-2"><T text="Дараах"/><ChevronRight size={16}/></Link>}
    </LocalNav>}
  </main>;
}
