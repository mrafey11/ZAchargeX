import type { Metadata } from "next";
import CampaignPage from "@/components/admin/pages/CampaignPage";

export const metadata: Metadata = { title: "Campaign" };

export default function Page() {
  return <CampaignPage />;
}
