import type { Metadata } from "next";
import LeadPage from "@/components/admin/pages/LeadPage";

export const metadata: Metadata = { title: "Lead" };

export default function Page() {
  return <LeadPage />;
}
