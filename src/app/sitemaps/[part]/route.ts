import { prisma } from "@/lib/prisma";
import { batchSize, sitemapPart, xml } from "@/lib/sitemap";
export async function GET(_: Request, context: { params: Promise<{ part: string }> }) {
  const { part } = await context.params;
  if (!/^[1-9]\d{0,3}\.xml$/.test(part)) return new Response(null, { status: 404 });
  const n = parseInt(part, 10);
  const rows = await prisma.movie.findMany({ where: { status: "live" }, select: { slug: true },
    orderBy: [{ createdAt: "asc" }, { id: "asc" }], skip: (n - 1) * batchSize, take: batchSize });
  if (!rows.length && n > 1) return new Response(null, { status: 404 });
  return xml(sitemapPart(n === 1, rows));
}
