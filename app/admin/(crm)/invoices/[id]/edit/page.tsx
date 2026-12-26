import type { Metadata } from "next";
import { EditInvoicePage } from "@/components/admin/pages/InvoiceEditorPages";

export const metadata: Metadata = { title: "Edit invoice" };

export default function Page() {
  return <EditInvoicePage />;
}
