type Release = { id: number; title: string; release_date: string; poster_path?: string; overview?: string; adult?: boolean };
export async function getUpcomingReleases(language: string): Promise<Release[]> {
 const token = process.env.TMDB_API_READ_ACCESS_TOKEN;
 const key = process.env.TMDB_API_KEY;
 if (!token && !key) return [];
 const today = new Date().toISOString().slice(0,10);
 const pages = await Promise.allSettled([1,2,3].map(async page => {
  const url = new URL("https://api.themoviedb.org/3/movie/upcoming");
  url.searchParams.set("language", language);
  url.searchParams.set("page", String(page));
  if (key) url.searchParams.set("api_key",key);
  const response = await fetch(url,{headers: token ? {Authorization: "Bearer "+token} : {}, next:{revalidate:1800},signal:AbortSignal.timeout(5000)});
  if (!response.ok) throw new Error("Release catalog unavailable");
  const data = await response.json() as {results?: Release[]};
  return data.results ?? [];
 }));
 const unique = new Map<number,Release>();
 for (const page of pages) if (page.status === "fulfilled") for (const item of page.value) {
  if (!item.adult && Number.isInteger(item.id) && item.title && /^\d{4}-\d{2}-\d{2}$/.test(item.release_date) && item.release_date > today) unique.set(item.id,item);
 }
 return [...unique.values()].sort((a,b)=>a.release_date.localeCompare(b.release_date));
}
