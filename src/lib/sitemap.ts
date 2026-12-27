import { origin, locales, localized } from "../i18n/routing";

export const batchSize = 500;
export const xml = (content: string) => new Response('<?xml version="1.0" encoding="UTF-8"?>' + content, {
  headers: { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "public, s-maxage=900, stale-while-revalidate=3600" }
});
const namespace = 'xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"';
export function sitemapIndex(count: number) {
  return '<sitemapindex ' + namespace + '>' + Array.from({ length: Math.max(1, Math.ceil(count / batchSize)) }, (_, i) =>
    '<sitemap><loc>' + origin + '/sitemaps/' + (i + 1) + '.xml</loc></sitemap>').join("") + '</sitemapindex>';
}
export function sitemapPart(first: boolean, movies: {slug: string}[]) {
  const paths = first ? ["/","/kinonuud","/series","/tv-show","/iluu-uzsen","/medeelel"] : [];
  for (const movie of movies) paths.push("/kino/" + encodeURIComponent(movie.slug));
  return '<urlset ' + namespace + '>' + paths.map(path => locales.map(lang =>
    '<url><loc>' + origin + localized(lang, path) + '</loc></url>').join("")).join("") + '</urlset>';
}
