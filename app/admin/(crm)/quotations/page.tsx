import type { Metadata } from "next";
import QuotationsPage from "@/components/admin/pages/QuotationsPage";

export const metadata: Metadata = { title: "Quotations" };

export default function Page() {
  return <QuotationsPage />;
}
