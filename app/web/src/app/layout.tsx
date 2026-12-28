import type { Metadata } from "next";
import type { ReactNode } from "react";
import localFont from "next/font/local";
import { Space_Mono } from "next/font/google";
import { AppShell } from "@/components/AppShell";
import { PrivyRoot } from "@/components/PrivyRoot";
import { getCatalog, getChainStatus, getHookitCoins } from "@/lib/api";
import { NARRATIVE } from "@/lib/narrative";
import { X_HANDLE } from "@/lib/social";
import "./globals.css";

const sans = localFont({
  src: [
    { path: "../fonts/Satoshi-Regular.woff2", weight: "400", style: "normal" },
    { path: "../fonts/Satoshi-Medium.woff2", weight: "500", style: "normal" },
    { path: "../fonts/Satoshi-Bold.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-sans",
  display: "swap",
});
const mono = Space_Mono({ subsets: ["latin"], weight: ["400", "700"], variable: "--font-mono" });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  title: "Winkpedia · the builder record on ink",
  description: NARRATIVE.meta,
  openGraph: {
    title: "Winkpedia · the builder record on ink",
    description: NARRATIVE.meta,
    type: "website",
    siteName: "winkpedia",
    images: [{ url: "/brand/og-1200x630.png", width: 1200, height: 630, alt: "the builder record on ink" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Winkpedia · the builder record on ink",
    description: NARRATIVE.meta,
    creator: X_HANDLE,
    site: X_HANDLE,
    images: ["/brand/og-1200x630.png"],
  },
  icons: {
    icon: [{ url: "/brand/favicon.ico" }, { url: "/icon.svg", type: "image/svg+xml" }],
    apple: "/brand/apple-icon-180.png",
  },
};

export default async function RootLayout({ children }: { children: ReactNode }) {
  const [chain, coins, catalog] = await Promise.all([getChainStatus(), getHookitCoins("", 6), getCatalog()]);
  const coinLabels = coins.coins
    .map((coin) => coin.ticker || coin.name || "")
    .filter(Boolean)
    .slice(0, 6);
  const releaseLabels = (catalog.latestShips || [])
    .map((ship) => `${ship.name} ${ship.title}`)
    .filter(Boolean)
    .slice(0, 6);

  return (
    <html lang="en" className={`${sans.variable} ${mono.variable}`}>
      <body>
        <PrivyRoot>
          <AppShell chain={chain} coins={coinLabels} releases={releaseLabels}>
            {children}
          </AppShell>
        </PrivyRoot>
      </body>
    </html>
  );
}
