import { language, type PageLanguage } from "@/i18n/seo";
import { T, LanguageProvider } from "@/i18n/provider";
import type { Metadata, Viewport } from "next";
import "@fontsource-variable/manrope";
import "../globals.css";
import Link from "@/components/local-link";
import Script from "next/script";
import PwaRegister from "@/components/pwa-register";
import SiteHeader from "@/components/site-header";

export const metadata: Metadata = {
  title: "KINOMON",
  applicationName: "KINOMON",
  appleWebApp: { capable: true, title: "KINOMON", statusBarStyle: "black-translucent" },
  icons: { icon: "/icon-192.png", apple: "/icon-192.png" },
  metadataBase: new URL("https://kinomon.cc")
};

export const viewport: Viewport = { themeColor: "#08090c", viewportFit: "cover" };

export default async function RootLayout({ children, params }: PageLanguage & { children: React.ReactNode }) {
  const lang = language((await params).lang);
  return <html lang={lang}><head><meta name="sideprojectors-verification" content="2f77e648f12284f6c7f1c1c25445767f" />
    <script dangerouslySetInnerHTML={{ __html: `
        window.addEventListener("error", function retryMissingBuildAsset(event) {
          var element = event.target;
          if (!element || (element.tagName !== "SCRIPT" && element.tagName !== "LINK")) return;
          if (element.tagName === "LINK" && element.rel !== "stylesheet") return;
          var asset = new URL(element.src || element.href, window.location.href);
          if (asset.origin !== window.location.origin || !asset.pathname.startsWith("/_next/static/")) return;
          if (navigator.onLine === false) return;
          var page = new URL(window.location.href);
          if (page.searchParams.has("_kinomon_retry")) return;
          page.searchParams.set("_kinomon_retry", Date.now().toString());
          window.location.replace(page.href);
        }, true);
      ` }} />
  </head><body><Script src="https://www.googletagmanager.com/gtag/js?id=G-P6PBJ2G5LL" strategy="afterInteractive"/>
    <Script id="kinomon-analytics" strategy="afterInteractive">{`
      if (location.hostname === "kinomon.cc") {
        window.dataLayer = window.dataLayer || [];
        function gtag() { window.dataLayer.push(arguments); }
        gtag("js", new Date());
        gtag("config", "G-P6PBJ2G5LL", { allow_google_signals: false, allow_ad_personalization_signals: false });
      }
    `}</Script>
    <LanguageProvider locale={lang}><PwaRegister/><SiteHeader/>{children}
    <footer className="border-t border-white/10 bg-[#101014] px-5 py-7">
      <div className="mx-auto max-w-[1440px] md:px-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm font-bold">2026 Created by Boro</p>
          <Link href="/medeelel" className="text-xs text-white/65 hover:text-white"><T text="Сайтын тухай"/></Link>
        </div>
      </div>
    </footer></LanguageProvider>
  </body></html>;
}
