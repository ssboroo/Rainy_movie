import { prisma } from "@/lib/prisma";
import { sitemapIndex, xml } from "@/lib/sitemap";
export const dynamic = "force-dynamic";
export async function GET() {
  return xml(sitemapIndex(await prisma.movie.count({ where: { status: "live" } })));
}
