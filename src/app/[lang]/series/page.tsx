import { language, section, type PageLanguage } from "@/i18n/seo";
export const generateMetadata = section("/series", "Цуврал");
import TvCatalog, { type TvSearch } from "@/components/tv-catalog";

export default async function SeriesPage({ searchParams, params }: PageLanguage & { searchParams: Promise<TvSearch> }) {
  return <TvCatalog lang={language((await params).lang)} kind="series" search={await searchParams}/>;
}
