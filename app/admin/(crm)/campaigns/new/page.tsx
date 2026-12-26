import type { Metadata } from "next";
import { NewCampaignPage } from "@/components/admin/pages/CampaignEditorPages";

export const metadata: Metadata = { title: "New campaign" };

export default function Page() {
  return <NewCampaignPage />;
}
