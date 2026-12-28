import { connection } from "next/server";
import { labels, ReleaseCard } from "@/components/upcoming";
import { localeTags } from "@/i18n/routing";
import { language, type PageLanguage } from "@/i18n/seo";
import { getUpcomingReleases } from "@/lib/upcoming";

export const revalidate = 1800;

export async function generateMetadata({params}: PageLanguage) {
 const lang = language((await params).lang);
 return {title: labels[lang][0] + " | KINOMON"};
}
export default async function Upcoming({params}: PageLanguage) {
 const lang = language((await params).lang);
 await connection();
 const [title,,empty] = labels[lang];
 const movies = await getUpcomingReleases(localeTags[lang]);
 return <main className="mx-auto max-w-[1440px] px-4 py-8 md:px-8">
 <h1 className="mb-6 text-3xl font-extrabold">{title}</h1>
 {!movies.length && <p role="status">{empty}</p>}
 <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
 {movies.map(movie => <ReleaseCard key={movie.id} movie={movie} lang={lang} />)}
 </ul><p className="mt-6 text-xs text-white/60">This product uses the TMDB API but is not endorsed or certified by TMDB.</p>
 </main>;
}
