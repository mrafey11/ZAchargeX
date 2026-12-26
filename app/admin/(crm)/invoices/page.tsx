import type { Metadata } from "next";
import InvoicesPage from "@/components/admin/pages/InvoicesPage";

export const metadata: Metadata = { title: "Invoices" };

export default function Page() {
  return <InvoicesPage />;
}
