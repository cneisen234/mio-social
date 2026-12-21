import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { Nunito, Nunito_Sans, Sniglet, Gochi_Hand } from "next/font/google";
import "./globals.css";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import { navLinks, siteUrl } from "@/lib/mio-social";

// Display: Nunito Black. Laid over the letters of their logo, it was the closest
// Google font to the "mio social smoothie" lettering. Headlines only.
const nunito = Nunito({
  subsets: ["latin"],
  weight: ["800", "900"],
  variable: "--font-nunito",
});

// Heading: Sniglet, a bubbly rounded face for titles, buttons and labels. Its
// regular weight: the ExtraBold was too heavy to read at small sizes.
const sniglet = Sniglet({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-sniglet",
});

// Body: Nunito Sans, the shared workhorse.
const nunitoSans = Nunito_Sans({
  subsets: ["latin"],
  variable: "--font-nunito-sans",
});

// Hand-lettered accent: marker print, like the menu on their easel board. Sparingly.
const gochi = Gochi_Hand({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-gochi",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  // "Mio" alone collides with the MiO drink brand in search, so the title says
  // what and where.
  title: {
    default: "Mio Social — Smoothies & Refreshers | Mio, Michigan",
    template: "%s — Mio Social | Mio, Michigan",
  },
  description:
    "Mio Social is a smoothie cafe in Mio, Michigan: fresh blended smoothies, refreshers and specialty drinks at 339 E Miller Rd.",
  applicationName: "Mio Social",
  appleWebApp: { title: "Mio Social" },
  openGraph: { siteName: "Mio Social" },
  formatDetection: { email: false, address: false, telephone: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#EA1E54",
};

// reCAPTCHA v3 runs invisibly on every page once its key is set (.env.local).
const RECAPTCHA_SITE_KEY = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${nunito.variable} ${sniglet.variable} ${nunitoSans.variable} ${gochi.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <a href="#main-content" className="skip-link">Skip to content</a>
        <Navigation links={navLinks} />
        <main id="main-content" tabIndex={-1} className="flex-1">{children}</main>
        <Footer />
        {RECAPTCHA_SITE_KEY ? (
          <Script src={`https://www.google.com/recaptcha/api.js?render=${RECAPTCHA_SITE_KEY}`} strategy="afterInteractive" />
        ) : null}
      </body>
    </html>
  );
}
