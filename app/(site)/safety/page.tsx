import type { Metadata } from "next";
import { pageMetadata } from "@/lib/site";
import { FolderCheck, Headset, HardHat } from "lucide-react";
import PageHero from "@/components/ui/PageHero";
import Reveal from "@/components/ui/Reveal";
import SectionHeading from "@/components/ui/SectionHeading";
import Safety from "@/components/Safety";
import ShieldOrbit from "@/components/pages/safety/ShieldOrbit";
import CtaBand from "@/components/CtaBand";

export const metadata: Metadata = pageMetadata({
  path: "/safety",
  title: "Safety standard",
  description: "Every ZA ChargeX installation follows the same 8-step safety standard, supervised and signed off by a qualified lead electrician.",
});

const accountable = [
  { icon: HardHat, title: "A qualified lead electrician", text: "Supervises every installation and signs off the safety checklist." },
  { icon: FolderCheck, title: "A record of every step", text: "No job is closed until every step is recorded, and the full record is kept on file." },
  { icon: Headset, title: "One team to call", text: "Any claim is acknowledged within 1 working day and routed to the installation team." },
];

export default function SafetyPage() {
  return (
    <main>
      <PageHero
        tone="pale"
        title={
          <>
            Safe by <span className="text-leaf">standard,</span> not by chance.
          </>
        }
        lead="The same 8-step standard on every job: from survey and earthing to testing, handover and a full written record."
        aside={<ShieldOrbit />}
        background={<div className="dot-grid pointer-events-none absolute inset-0 opacity-50" />}
      />

      <Safety />

      <section className="bg-mint py-28 md:py-36">
        <div className="mx-auto max-w-7xl px-5 md:px-8">
          <SectionHeading title="Someone accountable at every stage." />
          <div className="mt-14 grid gap-4 md:grid-cols-3">
            {accountable.map(({ icon: Icon, title, text }, i) => (
              <Reveal key={title} delay={i * 0.1}>
                <div className="group h-full rounded-[2rem] bg-white p-8 transition-colors duration-500 hover:bg-ink">
                  <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-lime transition-transform duration-500 ease-expo group-hover:-rotate-6 group-hover:scale-110">
                    <Icon className="h-7 w-7" />
                  </span>
                  <h3 className="mt-12 text-2xl font-semibold transition-colors duration-500 group-hover:text-white">{title}</h3>
                  <p className="mt-3 text-muted transition-colors duration-500 group-hover:text-white/70">{text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <CtaBand title="Installed safely, from day one." />
    </main>
  );
}
