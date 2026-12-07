import type { Metadata } from "next";
import {
  Amiri,
  Instrument_Serif,
  Inter,
  JetBrains_Mono,
} from "next/font/google";
import type { ReactNode } from "react";

import "./globals.css";

const editorial = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  variable: "--pv-serif",
});

const sans = Inter({
  subsets: ["latin"],
  variable: "--pv-sans",
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--pv-mono",
});

const arabicDisplay = Amiri({
  subsets: ["arabic", "latin"],
  weight: ["400", "700"],
  variable: "--pv-arabic",
});

export const metadata: Metadata = {
  title: {
    default: "Social ops hub",
    template: "%s · Hub",
  },
  description: "Central admin for PodVerdict, Duo, and your other brands",
  robots: { index: false, follow: false },
};

export default function RootLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en">
      <body
        className={`${editorial.variable} ${sans.variable} ${mono.variable} ${arabicDisplay.variable}`}
      >
        {children}
      </body>
    </html>
  );
}