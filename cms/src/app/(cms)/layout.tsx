import type { Metadata } from "next";
import React from "react";

export const metadata: Metadata = {
  title: "Talentwave Digital CMS",
  robots: {
    index: false,
    follow: false,
  },
};

export default function CmsRootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body style={{ backgroundColor: "#08090B", color: "#F8FAFC", margin: 0 }}>
        {children}
      </body>
    </html>
  );
}
