import type { Metadata } from "next";
import InvoicePage from "@/components/admin/pages/InvoicePage";

export const metadata: Metadata = { title: "Invoice" };

export default function Page() {
  return <InvoicePage />;
}
