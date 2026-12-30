import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { MOOD_BOOT_SCRIPT } from "@/lib/mood";
import { Providers } from "@/components/Providers";
import { SmoothAnchors } from "@/components/SmoothAnchors";
import "./globals.css";

export const metadata: Metadata = {
  title: "Holywings — Never Stop Flying · Recreated",
  description:
    "An editorial reimagining of Holywings: one address, two lives — daylife and nightlife across 24 brands, stages, tables and the app. Fan-made concept demo, not affiliated with Holywings or HW Group.",
  applicationName: "Holywings Recreated",
  keywords: ["Holywings", "daylife", "nightlife", "Indonesia", "concept", "editorial", "WebGL", "Next.js"],
  openGraph: {
    title: "Holywings — Never Stop Flying",
    description:
      "One address, two lives. A daylife/nightlife reimagining of Holywings — brands, stages, tables and the app in one editorial issue.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#080706",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" data-mood="night" suppressHydrationWarning>
      <head>
        <link rel="preload" href="/fonts/NotoSans-ExtraBold.ttf" as="font" type="font/ttf" crossOrigin="anonymous" />
        <link rel="preload" href="/fonts/NotoSans-Regular.ttf" as="font" type="font/ttf" crossOrigin="anonymous" />
        <link rel="preload" href="/fonts/InstrumentSerif-Italic.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <script dangerouslySetInnerHTML={{ __html: MOOD_BOOT_SCRIPT }} />
      </head>
      <body>
        <Providers>
          {children}
          <SmoothAnchors />
        </Providers>
      </body>
    </html>
  );
}
