import { language, section, type PageLanguage } from "@/i18n/seo";
export const generateMetadata = section("/tv-show", "ТВ шоу");
import TvCatalog, { type TvSearch } from "@/components/tv-catalog";

export default async function ShowPage({ searchParams, params }: PageLanguage & { searchParams: Promise<TvSearch> }) {
  return <TvCatalog lang={language((await params).lang)} kind="show" search={await searchParams}/>;
}
