export type Release = { id: number; title: string; release_date: string; poster_path?: string; overview?: string; adult?: boolean };
export async function getUpcomingReleases(language: string): Promise<Release[]> {
 const token = process.env.TMDB_API_READ_ACCESS_TOKEN || process.env.TMDB_TOKEN;
 const key = process.env.TMDB_API_KEY;
 if (!token && !key) return [];
 const today = new Date().toISOString().slice(0,10);
 const requestPage = async (page: number, discover = false) => {
  const url = new URL(discover ? "https://api.themoviedb.org/3/discover/movie" : "https://api.themoviedb.org/3/movie/upcoming");
  if (discover) {
    url.searchParams.set("primary_release_date.gte", new Date(Date.now() + 86400000).toISOString().slice(0,10));
    url.searchParams.set("primary_release_date.lte", new Date(Date.now() + 90 * 86400000).toISOString().slice(0,10));
    url.searchParams.set("sort_by", "popularity.desc");
    url.searchParams.set("include_adult", "false");
  }
  url.searchParams.set("language", language);
  url.searchParams.set("page", String(page));
  if (!token && key) url.searchParams.set("api_key",key);
  const response = await fetch(url,{headers: token ? {Authorization: "Bearer "+token} : {}, next:{revalidate:1800},signal:AbortSignal.timeout(5000)});
  if (!response.ok) throw new Error("Release catalog unavailable");
  const data = await response.json() as {results?: Release[]};
  return data.results ?? [];
 };
 const pages = await Promise.allSettled([1,2,3].map(page => requestPage(page)));
 if (!pages.some(p => p.status === "fulfilled" && p.value.some(m => !m.adult && m.release_date > today))) {
   pages.push(...await Promise.allSettled([requestPage(1, true)]));
 }
 const unique = new Map<number,Release>();
 for (const page of pages) if (page.status === "fulfilled") for (const item of page.value) {
  if (!item.adult && Number.isInteger(item.id) && item.title && /^\d{4}-\d{2}-\d{2}$/.test(item.release_date) && item.release_date > today) unique.set(item.id,item);
 }
 return [...unique.values()].sort((a,b)=>a.release_date.localeCompare(b.release_date));
}

export function countdown(date: string, lang: string, now = Date.now()) {
  const days = Math.ceil((Date.parse(date) - now) / 86400000);
  if (days <= 0) return "";
  const ru = new Intl.PluralRules("ru").select(days);
  switch (lang) {
    case "mn": return days + " хоногийн дараа";
    case "zh": return days + "天后上映";
    case "ko": return "D-" + days;
    case "ru": return "Через " + days + " " + (ru === "one" ? "день" : ru === "few" ? "дня" : "дней");
    default: return "In " + days + (days === 1 ? " day" : " days");
  }
}

type Video = { site: string; type: string; key: string; official?: boolean };
export function trailerKey(videos: Video[]) {
  const trailers = videos.filter(v => v.site === "YouTube" && v.type === "Trailer" && /^[\w-]{11}$/.test(v.key));
  return (trailers.find(v => v.official) ?? trailers[0])?.key;
}
