import Hero from "@/components/Hero";
import ProblemSolution from "@/components/ProblemSolution";
import HowItWorks from "@/components/HowItWorks";
import Promises from "@/components/Promises";
import ExplorePages from "@/components/ExplorePages";
import CtaBand from "@/components/CtaBand";

export default function Home() {
  return (
    <main>
      <Hero />
      <ProblemSolution />
      <HowItWorks />
      <Promises />
      <ExplorePages />
      <CtaBand />
    </main>
  );
}
