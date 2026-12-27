import "@fontsource-variable/manrope";
import "../globals.css";
export const metadata = { title: "KINOMON Admin", robots: { index: false } };
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <html lang="mn"><body>{children}</body></html>;
}
