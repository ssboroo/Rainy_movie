import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { MovieStatus } from "@prisma/client";
export const revalidate = 900;
export default async function LegacyMovieRedirect({ params }: { params: Promise<{ id: string; lang: string }> }) {
  const { id, lang } = await params;
  if (!/^\d{1,9}$/.test(id)) notFound();
  const movie = await prisma.movie.findFirst({ where: { tmdbId: Number(id), status: MovieStatus.live }, select: { slug: true } });
  if (!movie) notFound();
  redirect(`/${lang}/kino/${movie.slug}`);
}
