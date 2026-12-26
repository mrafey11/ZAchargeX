import type { Metadata } from "next";
import { NewQuotationPage } from "@/components/admin/pages/QuotationEditorPages";

export const metadata: Metadata = { title: "New quotation" };

export default function Page() {
  return <NewQuotationPage />;
}
