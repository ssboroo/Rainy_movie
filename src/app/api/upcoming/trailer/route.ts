import { trailerKey } from "@/lib/upcoming";
import { localeTags, isLocale } from "@/i18n/routing";

export async function GET(request: Request) {
  const query = new URL(request.url).searchParams;
  const id = query.get("id") ?? "";
  const lang = query.get("lang") ?? "";
  if (!/^[1-9]\d{0,8}$/.test(id) || !isLocale(lang)) return new Response(null, { status: 400 });

  const token = process.env.TMDB_API_READ_ACCESS_TOKEN || process.env.TMDB_TOKEN;
  const key = process.env.TMDB_API_KEY;
  if (token || key) {
    for (const language of new Set([localeTags[lang], "en-US"])) {
      const url = new URL("https://api.themoviedb.org/3/movie/" + id + "/videos");
      url.searchParams.set("language", language);
      if (!token && key) url.searchParams.set("api_key", key);
      try {
        const result = await fetch(url, {
          headers: token ? { Authorization: "Bearer " + token } : {},
          next: { revalidate: 1800 },
          signal: AbortSignal.timeout(3500)
        });
        if (!result.ok) break;
        const video = trailerKey((await result.json()).results ?? []);
        if (video) return Response.redirect("https://www.youtube.com/watch?v=" + video);
      } catch { break; }
    }
  }
  return Response.redirect("https://www.themoviedb.org/movie/" + id + "/videos");
}
