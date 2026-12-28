import { localeTags } from "@/i18n/routing";
import { language, type PageLanguage } from "@/i18n/seo";
import { getUpcomingReleases } from "@/lib/upcoming";

export const revalidate = 1800;
const labels = {
 mn: ["Удахгүй гарах кино", "Нээлтийн огноо", "Мэдээлэл түр боломжгүй байна"],
 en: ["Upcoming movies", "Release date", "Release information is temporarily unavailable"],
 ru: ["Скоро в кино", "Дата премьеры", "Информация временно недоступна"],
 zh: ["即将上映", "上映日期", "上映信息暂不可用"],
 ko: ["개봉 예정 영화", "개봉일", "개봉 정보가 일시적으로 제공되지 않습니다"]
};
export async function generateMetadata({params}: PageLanguage) {
 const lang = language((await params).lang);
 return {title: labels[lang][0] + " | KINOMON"};
}
export default async function Upcoming({params}: PageLanguage) {
 const lang = language((await params).lang);
 const [title,date,empty] = labels[lang];
 const movies = await getUpcomingReleases(localeTags[lang]);
 return <main className="mx-auto max-w-[1440px] px-4 py-8 md:px-8">
 <h1 className="mb-6 text-3xl font-extrabold">{title}</h1>
 {!movies.length && <p role="status">{empty}</p>}
 <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
 {movies.map(movie => <li key={movie.id} className="overflow-hidden rounded-xl border border-white/10 bg-[#15171d]">
 {/* eslint-disable-next-line @next/next/no-img-element */}
 {movie.poster_path ? <img loading="lazy" alt="" className="aspect-[2/3] w-full object-cover" src={"https://image.tmdb.org/t/p/w500"+movie.poster_path}/> : <div className="aspect-[2/3] bg-white/5"/>}
 <div className="p-3"><h2 className="font-bold">{movie.title}</h2><p className="mt-2 text-sm text-red-400">{date}: <time dateTime={movie.release_date}>{movie.release_date}</time></p><p className="mt-2 line-clamp-4 text-xs text-white/65">{movie.overview}</p><a className="mt-3 inline-block text-xs underline" href={"https://www.themoviedb.org/movie/"+movie.id}>TMDB</a></div>
 </li>)}
 </ul><p className="mt-6 text-xs text-white/60">This product uses the TMDB API but is not endorsed or certified by TMDB.</p>
 </main>;
}
