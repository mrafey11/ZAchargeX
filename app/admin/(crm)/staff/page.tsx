import type { Metadata } from "next";
import StaffPage from "@/components/admin/pages/StaffPage";

export const metadata: Metadata = { title: "Staff" };

export default function Page() {
  return <StaffPage />;
}
