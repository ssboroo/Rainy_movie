import { connection } from "next/server";
import HorizontalShelf from "@/components/horizontal-shelf";
import { localeTags } from "@/i18n/routing";
import type { Locale } from "@/i18n/messages";
import { countdown, getUpcomingReleases, type Release } from "@/lib/upcoming";

export const labels = {
 mn: ["Удахгүй гарах кино", "Нээлтийн огноо", "Мэдээлэл түр боломжгүй байна"],
 en: ["Upcoming movies", "Release date", "Release information is temporarily unavailable"],
 ru: ["Скоро в кино", "Дата премьеры", "Информация временно недоступна"],
 zh: ["即将上映", "上映日期", "上映信息暂不可用"],
 ko: ["개봉 예정 영화", "개봉일", "개봉 정보가 일시적으로 제공되지 않습니다"]
};

const trailers = { mn: "Трейлер", en: "Trailer", ru: "Трейлер", zh: "预告片", ko: "예고편" };

export async function UpcomingShelf({ lang }: { lang: Locale }) {
  await connection();
  const movies = await getUpcomingReleases(localeTags[lang]);
  if (!movies.length) return null;
  return <HorizontalShelf title={labels[lang][0]} href="/upcoming">
    {movies.slice(0, 12).map(movie => <ReleaseCard key={movie.id} movie={movie} lang={lang} compact />)}
  </HorizontalShelf>;
}

export function ReleaseCard({ movie, lang, compact }: { movie: Release; lang: Locale; compact?: boolean }) {
  const left = countdown(movie.release_date, lang);
  if (!left) return null;
  return <li className="relative flex flex-col overflow-hidden rounded-xl border border-white/10 bg-[#15171d]">
    {/* eslint-disable-next-line @next/next/no-img-element */}
 {movie.poster_path ? <img loading="lazy" alt="" className="aspect-[2/3] w-full object-cover" src={"https://image.tmdb.org/t/p/w500"+movie.poster_path}/> : <div className="aspect-[2/3] bg-white/5"/>}

    <span className="absolute left-2 top-2 rounded-md bg-black/85 px-2 py-1 text-xs font-bold">{left}</span>
    <div className="flex flex-1 flex-col p-3">
      <h3 className="line-clamp-2 font-bold">{movie.title}</h3>
      <time className="mt-1 text-sm text-red-400" dateTime={movie.release_date}>
        {new Intl.DateTimeFormat(localeTags[lang], { dateStyle: "medium", timeZone: "UTC" }).format(new Date(movie.release_date))}
      </time>
      {!compact && <p className="mt-2 line-clamp-4 text-xs text-white/65">{movie.overview}</p>}
      <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-3 text-xs">
        <a target="_blank" rel="noopener noreferrer" className="rounded-md bg-[#c50914] px-2 py-2 font-bold hover:bg-red-600"
          href={"/api/upcoming/trailer?id=" + movie.id + "&lang=" + lang} aria-label={movie.title + " · " + trailers[lang]}>
          ▶ {trailers[lang]}
        </a>
        <a className="text-white/70 underline" href={"https://www.themoviedb.org/movie/" + movie.id}>TMDB</a>
      </div>
    </div>
  </li>;
}
