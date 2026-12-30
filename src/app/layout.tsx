import type { Metadata } from "next";
import { Cormorant_Garamond, Jost } from "next/font/google";
import Script from "next/script";
import { LangProvider } from "@/i18n/lang";
import { SiteContentProvider } from "@/lib/site-content";
import "./globals.css";

const workThemeScript = `(function(){try{var p=location.pathname;if(p.indexOf("/admin")===0||p.indexOf("/perfil")===0){var t=localStorage.getItem("vivo-work-theme")==="light"?"light":"dark";document.documentElement.dataset.workTheme=t;document.documentElement.style.colorScheme=t;}}catch(e){}})();`;

const cormorant = Cormorant_Garamond({
  subsets: ["latin", "latin-ext", "cyrillic"],
  weight: ["300", "400", "500"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const jost = Jost({
  subsets: ["latin", "latin-ext", "cyrillic"],
  weight: ["300", "400", "500"],
  variable: "--font-jost",
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://vivo-talent-agency.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Vivo Talent Agency — Agencia internacional de talento para escenarios del mundo",
    template: "%s — Vivo Talent Agency",
  },
  description:
    "Agencia internacional de talento con sede en Cali, Colombia. Más de 20 años representando bailarines, músicos, acróbatas y elencos para cruceros, teatros, hoteles, festivales y parques temáticos.",
  icons: { icon: "/favicon.svg" },
  openGraph: {
    type: "website",
    locale: "es_CO",
    siteName: "Vivo Talent Agency",
    title: "Vivo Talent Agency — Agencia internacional de talento para escenarios del mundo",
    description:
      "Agencia internacional de talento con sede en Cali, Colombia. Más de 20 años representando bailarines, músicos, acróbatas y elencos para cruceros, teatros, hoteles, festivales y parques temáticos.",
    images: [{ url: "/media/vivo-aerial-hoop.jpg", width: 1920, height: 1277, alt: "Artista en aro aéreo de Las Vegas Cabaret" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Vivo Talent Agency — Agencia internacional de talento para escenarios del mundo",
    description:
      "Agencia internacional de talento con sede en Cali, Colombia. Más de 20 años representando bailarines, músicos, acróbatas y elencos.",
    images: ["/media/vivo-aerial-hoop.jpg"],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" data-scroll-behavior="smooth" suppressHydrationWarning className={`${cormorant.variable} ${jost.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-background text-foreground">
        <Script id="work-theme" strategy="beforeInteractive">{workThemeScript}</Script>
        <LangProvider>
          <SiteContentProvider>{children}</SiteContentProvider>
        </LangProvider>
      </body>
    </html>
  );
}
