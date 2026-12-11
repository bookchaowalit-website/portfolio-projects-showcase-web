import type { Metadata } from "next";
import { Space_Grotesk, Space_Mono } from "next/font/google";
import { SITE_URL } from "@/lib/site";
import "./globals.css";
import { socialCard } from "../lib/social-card";

// Font variables sit on <html>: the tokens live on :root and read them from there (see app/globals.css).
// Space Grotesk for names and reading, Space Mono for the catalogue labels.
const display = Space_Grotesk({ variable: "--font-display", subsets: ["latin"] });
const mono = Space_Mono({ variable: "--font-mono", subsets: ["latin"], weight: ["400", "700"] });

const DESCRIPTION = "A small searchable index rendered from one JSON file, with an all / featured view and a read-only MCP route. The records are samples.";

const SOCIAL_CARD = socialCard(String(SITE_URL));

export const metadata: Metadata = {
  title: "Projects Showcase | Bookchaowalit",
  description: DESCRIPTION,
  authors: [{ name: "Bookchaowalit", url: "https://bookchaowalit.com" }],
  creator: "Bookchaowalit",
  metadataBase: new URL(SITE_URL),
  alternates: { canonical: "/" },
  openGraph: { type: "website", locale: "en_US", url: "/", title: "Projects Showcase | Bookchaowalit", description: DESCRIPTION, siteName: "Bookchaowalit", ...SOCIAL_CARD.openGraph },
  twitter: SOCIAL_CARD.twitter,
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${display.variable} ${mono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
