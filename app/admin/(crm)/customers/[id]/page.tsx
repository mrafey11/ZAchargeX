import type { Metadata } from "next";
import CustomerPage from "@/components/admin/pages/CustomerPage";

export const metadata: Metadata = { title: "Customer" };

export default function Page() {
  return <CustomerPage />;
}
