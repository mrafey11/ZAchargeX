import type { Metadata } from "next";
import { pageMetadata } from "@/lib/site";
import { ArrowUpRight, CalendarDays, Car, House, Phone } from "lucide-react";
import PageHero from "@/components/ui/PageHero";
import Button from "@/components/ui/Button";
import Reveal from "@/components/ui/Reveal";
import SectionHeading from "@/components/ui/SectionHeading";
import JourneyVisual from "@/components/pages/how/JourneyVisual";
import QuoteScope from "@/components/pages/how/QuoteScope";
import StepsStory from "@/components/pages/how/StepsStory";
import CtaBand from "@/components/CtaBand";

export const metadata: Metadata = pageMetadata({
  path: "/how-it-works",
  title: "How it works",
  description: "From showroom to plugged in: booking at delivery, site survey, written quote, installation, then testing and handover.",
});

const prepare = [
  { icon: CalendarDays, title: "Your delivery date", text: "So we can line up your survey around it." },
  { icon: House, title: "Home address", text: "And where you park the car at home." },
  { icon: Car, title: "Your vehicle", text: "Make and model, so we know what we're wiring for." },
  { icon: Phone, title: "A phone number", text: "We call you to confirm the survey." },
];

export default function HowItWorksPage() {
  return (
    <main>
      <PageHero
        tone="mint"
        title={
          <>
            From showroom to <span className="text-leaf">plugged in.</span>
          </>
        }
        lead="Five clear steps, one accountable team. Here's exactly what happens between collecting your EV and charging it at home."
        aside={<JourneyVisual />}
      >
        <Button href="/book" size="lg" icon={<ArrowUpRight className="h-5 w-5" />}>
          Start with step one
        </Button>
      </PageHero>

      <StepsStory />

      <QuoteScope />

      <section className="bg-mint py-28 md:py-36">
        <div className="mx-auto max-w-7xl px-5 md:px-8">
          <SectionHeading title="Have these ready when you book." text="Four details are all we need to schedule your site survey." />
          <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {prepare.map(({ icon: Icon, title, text }, i) => (
              <Reveal key={title} delay={i * 0.08}>
                <div className="group h-full rounded-[2rem] bg-white p-7 transition-transform duration-500 ease-expo hover:-translate-y-2">
                  <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-pale text-leaf transition-colors duration-500 group-hover:bg-lime group-hover:text-ink">
                    <Icon className="h-6 w-6" />
                  </span>
                  <h3 className="mt-10 text-xl font-semibold">{title}</h3>
                  <p className="mt-2 text-muted">{text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <CtaBand title="Your charger, ready on day one." />
    </main>
  );
}
