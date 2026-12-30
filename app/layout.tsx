import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { SITE } from "@/lib/site";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
// Only used for a few small labels, so it is not worth delaying the page for.
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"], preload: false });

const title = "ZA ChargeX | Home EV Charger Installation in Islamabad & Rawalpindi";
const description = "Professional home EV charger installation, booked when you take delivery of your EV. One booking, one written quote, one accountable team.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: title, template: "%s | ZA ChargeX" },
  description,
  keywords: ["EV charger installation", "home EV charger", "Islamabad", "Rawalpindi", "Omoda", "Jaecoo", "BYD", "Chery", "AION", "wall charger Pakistan"],
  openGraph: {
    type: "website",
    locale: "en_PK",
    url: "/",
    siteName: SITE.name,
    title,
    description,
    images: [{ url: "/logo.jpeg", width: 1280, height: 440, alt: SITE.name }],
  },
  twitter: { card: "summary_large_image", title, description, images: ["/logo.jpeg"] },
};

export const viewport: Viewport = {
  themeColor: "#f1faec",
};

/** Shared shell only. The website adds its own frame in (site), the staff CRM in admin. */
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
      {/* suppressHydrationWarning: browser extensions (e.g. ColorZilla) add attributes to <body> */}
      <body className="min-h-full bg-white font-sans" suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
