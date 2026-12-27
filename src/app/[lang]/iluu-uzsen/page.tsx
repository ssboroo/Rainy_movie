import { section } from "@/i18n/seo";
export const generateMetadata = section("/iluu-uzsen", "Их үзсэн");
import { T } from "@/i18n/provider";
import Link from "@/components/local-link";
import { prisma } from "@/lib/prisma";
import { MovieStatus } from "@prisma/client";
import MoviePoster from "@/components/movie-poster";
export const dynamic = "force-dynamic";
export default async function MostViewedPage() {
  const movies = await prisma.movie.findMany({ where: { status: MovieStatus.live }, orderBy: [{ views: "desc" }, { createdAt: "desc" }], take: 100, select: { id: true, slug: true, titleEn: true, posterUrl: true, views: true } });
  return <main className="mx-auto min-h-screen max-w-[1440px] px-4 py-10 md:px-8"><Link href="/" className="text-sm text-white/45"><T text="← Нүүр"/></Link><h1 className="mb-8 mt-5 text-3xl font-black"><T text="Илүү үзсэн"/></h1><div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-6">{movies.map((movie,index) => <Link key={movie.id} href={`/kino/${movie.slug}`} className="group"><div className="relative"><MoviePoster posterUrl={movie.posterUrl} title={movie.titleEn}/><span className="absolute left-2 top-2 rounded bg-[#e50914] px-2 py-1 text-xs font-bold">{index+1}</span></div><h2 className="mt-2 line-clamp-2 text-sm font-semibold group-hover:text-[#e50914]">{movie.titleEn}</h2><p className="text-xs text-white/40">{movie.views.toLocaleString("mn-MN")} <T text="үзэлт"/></p></Link>)}</div></main>;
}
