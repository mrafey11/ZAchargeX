import type { Metadata } from "next";
import EmailsPage from "@/components/admin/pages/EmailsPage";

export const metadata: Metadata = { title: "Email log" };

export default function Page() {
  return <EmailsPage />;
}
