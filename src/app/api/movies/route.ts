import { once } from "@/lib/runtime-controls";
import { NextRequest, NextResponse } from "next/server";
import { getLiveMovies } from "@/lib/movies";
export const runtime = "nodejs";
export const revalidate = 900;
export async function GET(request: NextRequest) {
  const cursor = request.nextUrl.searchParams.get("cursor") || undefined;
  if (cursor && cursor.length > 512) return NextResponse.json({ error: "Invalid cursor" }, { status: 400 });
  const data = await once("feed:" + (cursor ?? ""), () => getLiveMovies(cursor));
  return NextResponse.json(data, { headers: { "Cloudflare-CDN-Cache-Control": "public, s-maxage=900", "Cache-Control": "public, s-maxage=900, stale-while-revalidate=3600" } });
}
