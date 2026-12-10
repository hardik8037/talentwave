import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Hero Concepts Lab",
  description: "Experimental 3D hero exploration sandbox.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function HeroConceptsLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return children;
}
