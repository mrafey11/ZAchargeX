import type { Metadata } from "next";
import PackagesPage from "@/components/admin/pages/PackagesPage";

export const metadata: Metadata = { title: "Packages" };

export default function Page() {
  return <PackagesPage />;
}
