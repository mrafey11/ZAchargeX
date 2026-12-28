import type { Metadata } from "next";
import { MessageCircle } from "lucide-react";
import { pageMetadata, whatsappLink } from "@/lib/site";
import PageHero from "@/components/ui/PageHero";
import Button from "@/components/ui/Button";
import { getOptions } from "@/lib/options";
import ServiceArea from "@/components/ServiceArea";
import AreaMap from "@/components/pages/area/AreaMap";
import CtaBand from "@/components/CtaBand";

export const metadata: Metadata = pageMetadata({
  path: "/service-area",
  title: "Service area",
  description: "Home EV charger installation across Islamabad and Rawalpindi, for homes with a parking space where a wall charger can be installed.",
});

export default async function ServiceAreaPage() {
  return (
    <main>
      <PageHero
        tone="white"
        reverse
        title={
          <>
            Serving the <span className="text-leaf">twin cities.</span>
          </>
        }
        lead="We install home chargers across Islamabad and Rawalpindi, from housing societies to private houses."
        aside={<AreaMap />}
      >
        <Button href={whatsappLink("Hi ZA ChargeX, do you cover my area?")} external variant="outline" size="lg" icon={<MessageCircle className="h-5 w-5" />}>
          Check my area
        </Button>
      </PageHero>

      <ServiceArea cars={(await getOptions()).cars} />

      <CtaBand title="In the twin cities? You're covered." />
    </main>
  );
}
