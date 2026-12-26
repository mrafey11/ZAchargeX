import type { Metadata } from "next";
import BookingsPage from "@/components/admin/pages/BookingsPage";

export const metadata: Metadata = { title: "Bookings" };

export default function Page() {
  return <BookingsPage />;
}
