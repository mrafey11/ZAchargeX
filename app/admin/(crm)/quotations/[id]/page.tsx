import type { Metadata } from "next";
import QuotationPage from "@/components/admin/pages/QuotationPage";

export const metadata: Metadata = { title: "Quotation" };

export default function Page() {
  return <QuotationPage />;
}
