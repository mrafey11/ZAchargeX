import type { Metadata } from "next";
import { EditQuotationPage } from "@/components/admin/pages/QuotationEditorPages";

export const metadata: Metadata = { title: "Edit quotation" };

export default function Page() {
  return <EditQuotationPage />;
}
