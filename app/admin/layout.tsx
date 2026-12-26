import type { Metadata } from "next";

export const metadata: Metadata = {
  title: { default: "CRM", template: "%s | ZA ChargeX CRM" },
  description: "Staff only.",
  robots: { index: false, follow: false },
  openGraph: null,
  twitter: null,
  keywords: null,
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return children;
}
