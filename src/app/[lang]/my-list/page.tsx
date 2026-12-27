import { DeviceList } from "@/components/device-list";
import { section, type PageLanguage } from "@/i18n/seo";
export async function generateMetadata(props: PageLanguage) {
  return { ...await section("/my-list", "Миний жагсаалт")(props), robots: { index: false } };
}
import WatchlistPage from "@/components/watchlist-page";
export default function MyList(){return process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ? <WatchlistPage/> : <DeviceList/>}
