import type { Metadata } from "next";
import { FileSignature, ShieldCheck, Wallet } from "lucide-react";
import { SITE, pageMetadata } from "@/lib/site";
import { FAQS } from "@/lib/content";
import PageHero from "@/components/ui/PageHero";
import Reveal from "@/components/ui/Reveal";
import SectionHeading from "@/components/ui/SectionHeading";
import FaqAccordion from "@/components/ui/FaqAccordion";
import Pricing from "@/components/Pricing";
import PriceVisual from "@/components/pages/pricing/PriceVisual";
import Comparison from "@/components/pages/pricing/Comparison";
import CtaBand from "@/components/CtaBand";

export const metadata: Metadata = pageMetadata({
  path: "/pricing",
  title: "Pricing",
  description: `Home EV charger installation from ${SITE.price}. See what's included, what's quoted separately, and how payment works.`,
});

const payment = [
  { icon: Wallet, title: "Pay the service charge", text: `${SITE.price}, paid once when you book.` },
  { icon: FileSignature, title: "Approve any extras", text: "After the survey, anything extra is quoted to you in writing." },
  { icon: ShieldCheck, title: "Nothing else without your OK", text: "Work beyond the agreed scope never starts unless you approve it." },
];

export default function PricingPage() {
  return (
    <main>
      <PageHero
        tone="white"
        align="center"
        title={
          <>
            One price. <span className="text-leaf">No surprises.</span>
          </>
        }
        lead="A fixed service charge that covers your survey, installation, testing and handover. Anything else is quoted in writing first."
        aside={<PriceVisual />}
        background={<div className="pointer-events-none absolute left-1/2 top-0 h-[520px] w-[900px] -translate-x-1/2 rounded-full bg-pale/70 blur-[140px]" />}
      />

      <Pricing />
      <Comparison />

      <section className="bg-pale py-28 md:py-36">
        <div className="mx-auto max-w-7xl px-5 md:px-8">
          <SectionHeading title="How payment works." />
          <div className="mt-14 grid gap-4 md:grid-cols-3">
            {payment.map(({ icon: Icon, title, text }, i) => (
              <Reveal key={title} delay={i * 0.1}>
                <div className="relative h-full overflow-hidden rounded-[2rem] bg-white p-8">
                  <span className="display text-outline absolute -right-2 -top-6 text-[8rem] leading-none">{i + 1}</span>
                  <span className="relative flex h-14 w-14 items-center justify-center rounded-2xl bg-lime">
                    <Icon className="h-6 w-6" />
                  </span>
                  <h3 className="relative mt-10 text-2xl font-semibold">{title}</h3>
                  <p className="relative mt-2 text-muted">{text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-white py-28 md:py-36">
        <div className="mx-auto grid max-w-7xl gap-14 px-5 md:px-8 lg:grid-cols-[0.8fr_1.2fr]">
          <SectionHeading title="Pricing questions." />
          <FaqAccordion items={FAQS.filter((f) => f.cat === "Pricing")} />
        </div>
      </section>

      <CtaBand />
    </main>
  );
}
