import type { Metadata } from "next";
import {
  Space_Grotesk,
  Inter,
  Plus_Jakarta_Sans,
  Instrument_Serif,
} from "next/font/google";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-plus-jakarta",
  display: "swap",
});

const instrumentSerif = Instrument_Serif({
  weight: "400",
  style: ["normal", "italic"],
  subsets: ["latin"],
  variable: "--font-instrument-serif",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://work.talentwavedigital.com"),
  title: {
    default: "TalentWave Digital — Client Portfolio & Case Showcase",
    template: "%s | TalentWave Digital Portfolio",
  },
  description:
    "Explore TalentWave Digital's client portfolio across India and Australia: SEO, Web Development, Social Media, Google Ads, AI Jewellery Shoots, and AI Reels.",
  alternates: {
    canonical: "https://work.talentwavedigital.com",
  },
  robots: {
    index: true,
    follow: true,
  },
  openGraph: {
    type: "website",
    url: "https://work.talentwavedigital.com",
    siteName: "TalentWave Digital Portfolio",
    title: "TalentWave Digital — Client Portfolio & Case Showcase",
    description:
      "Explore client partnerships powered by TalentWave Digital across India and Australia: local SEO, full-stack web growth, Google Ads, and AI Jewellery Shoots & Reels.",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "TalentWave Digital — Client Portfolio & Case Showcase",
    description:
      "Client portfolio across India and Australia spanning SEO, Web Development, Social Media, Google Ads, AI Jewellery Shoots, and AI Reels.",
  },
};

export default function PortfolioRootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${spaceGrotesk.variable} ${inter.variable} ${plusJakarta.variable} ${instrumentSerif.variable} dark scroll-smooth`}
    >
      <body className="bg-canvas text-primary-text font-body antialiased min-h-screen flex flex-col">
        {children}
      </body>
    </html>
  );
}
