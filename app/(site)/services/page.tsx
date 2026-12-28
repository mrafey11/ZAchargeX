import type { Metadata } from "next";
import { ArrowUpRight } from "lucide-react";
import { pageMetadata } from "@/lib/site";
import CtaBand from "@/components/CtaBand";
import Packages from "@/components/Packages";
import PackageStack from "@/components/pages/services/PackageStack";
import Button from "@/components/ui/Button";
import PageHero from "@/components/ui/PageHero";

export const metadata: Metadata = pageMetadata({
  path: "/services",
  title: "Installation packages",
  description: "Three home EV charger installation packages in Islamabad and Rawalpindi: labour only, labour with material, or a full installation with earthing.",
});

export default function ServicesPage() {
  return (
    <main>
      <PageHero
        tone="white"
        title={
          <>
            Our Installation <span className="text-leaf">Packages</span>
          </>
        }
        lead="For 7 kW, 10 kW and 11 kW home chargers. Pick the package that fits your home and we'll send a written quotation."
        aside={<PackageStack />}
      >
        <Button href="/book" size="lg" icon={<ArrowUpRight className="h-5 w-5" />}>
          Get a Quotation
        </Button>
      </PageHero>
      <Packages heading={false} />
      <CtaBand title="Not sure which one?" text="Choose “Not sure, please advise me” when you book. We'll recommend a package after we look at your home." />
    </main>
  );
}
