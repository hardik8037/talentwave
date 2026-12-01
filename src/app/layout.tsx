import type { Metadata, Viewport } from "next";
import { Space_Grotesk, Inter, Plus_Jakarta_Sans, Instrument_Serif } from "next/font/google";
import { Header } from "@/components/navigation/header";
import { Footer } from "@/components/footer/footer";
import {
  getServicesCatalogFromSource,
  getSiteConfigFromSource,
} from "@/lib/cms";
import { resolveAbsolutePublicImageUrl } from "@/lib/seo/metadata";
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

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-plus-jakarta",
  display: "swap",
});

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-instrument-serif",
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const { config: site } = await getSiteConfigFromSource();
  const ogImageUrl = resolveAbsolutePublicImageUrl(site.defaultOgImageUrl);

  return {
    title: {
      default: site.defaultSeoTitle,
      template: `%s | ${site.name}`,
    },
    description: site.defaultSeoDescription,
    metadataBase: new URL("https://talentwavedigital.com"),
    robots: {
      index: true,
      follow: true,
    },
    icons: {
      icon: [
        { url: "/favicon.ico" },
        { url: site.faviconUrl || "/icon.png", type: "image/png", sizes: "32x32" },
      ],
      shortcut: "/favicon.ico",
      apple: "/apple-icon.png",
    },
    openGraph: {
      type: "website",
      locale: "en_US",
      url: "https://talentwavedigital.com",
      siteName: site.name,
      title: site.defaultSeoTitle,
      description: site.defaultSeoDescription,
      ...(ogImageUrl ? { images: [{ url: ogImageUrl }] } : {}),
    },
  };
}

export const viewport: Viewport = {
  themeColor: "#08090B",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [{ config: site }, servicesCatalog] = await Promise.all([
    getSiteConfigFromSource(),
    getServicesCatalogFromSource(),
  ]);

  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${spaceGrotesk.variable} ${inter.variable} ${plusJakartaSans.variable} ${instrumentSerif.variable} dark`}
    >
      <body
        suppressHydrationWarning
        className="bg-canvas text-primary-text font-body min-h-screen flex flex-col antialiased selection:bg-cyan/30 selection:text-white"
      >
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:bg-cyan focus:text-canvas focus:rounded-md focus:font-display focus:font-semibold focus:shadow-lg"
        >
          Skip to content
        </a>
        <Header
          serviceCategories={servicesCatalog.serviceCategories}
          site={site}
        />
        <div id="main-content" className="flex-1">
          {children}
        </div>
        <Footer
          serviceCategories={servicesCatalog.serviceCategories}
          site={site}
        />
      </body>
    </html>
  );
}
