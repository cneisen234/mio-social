import type { Metadata, Viewport } from "next";
import { Gochi_Hand, Nunito, Nunito_Sans, Sniglet } from "next/font/google";
import Script from "next/script";
import Footer from "@/components/Footer";
import Navigation from "@/components/Navigation";
import { COLORS } from "@/lib/colors";
import { navLinks, shop, siteUrl } from "@/lib/mio-social";
import { RECAPTCHA_SITE_KEY } from "@/lib/recaptcha-client";
import "./globals.css";

/** Headlines: the closest match to their logo's letters. */
const nunito = Nunito({ subsets: ["latin"], weight: ["800", "900"], variable: "--font-nunito" });
/** Titles, buttons and labels. Regular: its ExtraBold is too heavy to read at small sizes. */
const sniglet = Sniglet({ subsets: ["latin"], weight: "400", variable: "--font-sniglet" });
const nunitoSans = Nunito_Sans({ subsets: ["latin"], variable: "--font-nunito-sans" });
/** Marker print, like the menu on their easel board. */
const gochi = Gochi_Hand({ subsets: ["latin"], weight: "400", variable: "--font-gochi" });

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  // "Mio" alone is also a drink brand, so the title says what and where.
  title: {
    default: `Mio Social — Smoothies & Refreshers | ${shop.town}`,
    template: `%s — Mio Social | ${shop.town}`,
  },
  description: `Mio Social is a smoothie cafe in ${shop.town}: fresh blended smoothies, refreshers and specialty drinks at ${shop.address}.`,
  applicationName: "Mio Social",
  appleWebApp: { title: "Mio Social" },
  openGraph: { siteName: "Mio Social" },
  formatDetection: { email: false, address: false, telephone: false },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: COLORS.strawberry };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${nunito.variable} ${sniglet.variable} ${nunitoSans.variable} ${gochi.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <a href="#main-content" className="skip-link">
          Skip to content
        </a>
        <Navigation links={navLinks} />
        <main id="main-content" tabIndex={-1} className="flex-1">
          {children}
        </main>
        <Footer />
        {RECAPTCHA_SITE_KEY && <Script src={`https://www.google.com/recaptcha/api.js?render=${RECAPTCHA_SITE_KEY}`} strategy="afterInteractive" />}
      </body>
    </html>
  );
}
