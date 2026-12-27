import { cache } from "react";
import { localeTags } from "@/i18n/routing";
import type { Locale } from "@/i18n/messages";
import { once } from "./runtime-controls";

type Summary = { title?: string; overview?: string };
export const movieTranslation = cache(async (id: number, lang: Locale): Promise<Summary> => {
  const token = process.env.TMDB_API_READ_ACCESS_TOKEN || process.env.TMDB_TOKEN;
  const key = process.env.TMDB_API_KEY;
  if (lang === "en" || (!key && !token)) return {};
  return once("summary:" + lang + ":" + id, async () => {
    const url = new URL("https://api.themoviedb.org/3/movie/" + id);
    url.searchParams.set("language", localeTags[lang]);
    if (key && !token) url.searchParams.set("api_key", key);
    try {
      const response = await fetch(url, { headers: token ? { Authorization: "Bearer " + token } : {},
        signal: AbortSignal.timeout(3500), next: { revalidate: 86400 } });
      if (!response.ok) return {};
      const data = await response.json();
      return { title: data.title?.trim() || undefined, overview: data.overview?.trim() || undefined };
    } catch { return {}; }
  });
});
