import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import SmoothScroll from "@/components/SmoothScroll";
import Preloader from "@/components/motion/Preloader";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { SITE } from "@/lib/site";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

const title = "ZA ChargeX | Home EV Charger Installation in Islamabad & Rawalpindi";
const description = `Professional home EV charger installation from ${SITE.price}, booked when you take delivery of your EV. One booking, one payment, one accountable team.`;

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: title, template: "%s | ZA ChargeX" },
  description,
  keywords: ["EV charger installation", "home EV charger", "Islamabad", "Rawalpindi", "Omoda E5", "Jaecoo J7", "wall charger Pakistan"],
  alternates: { canonical: "/" },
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

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
      {/* suppressHydrationWarning: browser extensions (e.g. ColorZilla) add attributes to <body> */}
      <body className="min-h-full bg-white font-sans" suppressHydrationWarning>
        <noscript>
          <style>{`.reveal-pending,.hero-hide{visibility:visible!important}`}</style>
        </noscript>
        <SmoothScroll>
          <Preloader />
          <Navbar />
          {children}
          <Footer />
        </SmoothScroll>
      </body>
    </html>
  );
}
