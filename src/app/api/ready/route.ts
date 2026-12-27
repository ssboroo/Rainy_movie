import { prisma } from "@/lib/prisma";
import { once } from "@/lib/runtime-controls";
export const dynamic = "force-dynamic";
export async function GET() {
  const ok = await once("db-ready", async () => {
    try { await prisma.$queryRaw`SELECT 1`; return true; }
    catch { return false; }
  });
  return Response.json({ ok }, { status: ok ? 200 : 503, headers: { "Cache-Control": "no-store" } });
}
