import type { Metadata } from "next";
import { EditCampaignPage } from "@/components/admin/pages/CampaignEditorPages";

export const metadata: Metadata = { title: "Edit campaign" };

export default function Page() {
  return <EditCampaignPage />;
}
