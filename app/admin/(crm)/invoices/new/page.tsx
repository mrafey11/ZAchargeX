import type { Metadata } from "next";
import { NewInvoicePage } from "@/components/admin/pages/InvoiceEditorPages";

export const metadata: Metadata = { title: "New invoice" };

export default function Page() {
  return <NewInvoicePage />;
}
