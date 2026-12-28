import type { Metadata } from "next";
import CampaignSection from "@/components/campaigns/CampaignSection";
import Hero from "@/components/Hero";
import ProblemSolution from "@/components/ProblemSolution";
import HowItWorks from "@/components/HowItWorks";
import Packages from "@/components/Packages";
import Promises from "@/components/Promises";
import ExplorePages from "@/components/ExplorePages";
import CtaBand from "@/components/CtaBand";

// The layout holds the home title and Open Graph; only the canonical URL is set here.
export const metadata: Metadata = { alternates: { canonical: "/" } };

export default function Home() {
  return (
    <main>
      <Hero />
      <CampaignSection />
      <ProblemSolution />
      <HowItWorks />
      <Packages />
      <Promises />
      <ExplorePages />
      <CtaBand />
    </main>
  );
}
