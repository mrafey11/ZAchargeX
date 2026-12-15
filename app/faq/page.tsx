import type { Metadata } from "next";
import FaqExplorer from "@/components/pages/faq/FaqExplorer";
import CtaBand from "@/components/CtaBand";

export const metadata: Metadata = {
  title: "FAQ",
  description: "Answers about pricing, booking, coverage and support for ZA ChargeX home EV charger installation.",
};

export default function FaqPage() {
  return (
    <main>
      <FaqExplorer />
      <CtaBand />
    </main>
  );
}
