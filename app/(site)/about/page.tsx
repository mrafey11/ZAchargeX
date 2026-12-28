import type { Metadata } from "next";
import Image from "next/image";
import { ArrowUpRight, FileText, Handshake, HardHat, Headset } from "lucide-react";
import logo from "@/public/logo.jpeg";
import { PARTNER, pageMetadata, SITE } from "@/lib/site";
import CtaBand from "@/components/CtaBand";
import Button from "@/components/ui/Button";
import PageHero from "@/components/ui/PageHero";
import Reveal from "@/components/ui/Reveal";
import SectionHeading from "@/components/ui/SectionHeading";

export const metadata: Metadata = pageMetadata({
  path: "/about",
  title: "About us",
  description: "ZA ChargeX installs home EV chargers in Islamabad and Rawalpindi. Authorized Partner of Omoda & Jaecoo Islamabad.",
});

const how = [
  { icon: FileText, title: "Quoted in writing", text: "You see what is included before any work starts, and nothing starts without your approval." },
  { icon: HardHat, title: "Signed off by an electrician", text: "A qualified lead electrician supervises every installation and signs the safety checklist." },
  { icon: Headset, title: "One team to call", text: "Booking, installation and support all go through ZA ChargeX." },
];

export default function AboutPage() {
  return (
    <main>
      <PageHero
        tone="lime"
        title="Home charging, done properly."
        lead="ZA ChargeX installs home EV chargers in Islamabad and Rawalpindi, from the first site survey to a tested, working charger."
        aside={
          <div className="rounded-[2rem] bg-white p-10 md:p-14">
            <Image src={logo} alt={SITE.name} sizes="(min-width: 1024px) 420px, 80vw" className="h-auto w-full" />
            <p className="mt-6 text-center font-semibold text-leaf">Charge Smarter • Drive Greener</p>
          </div>
        }
      />

      <section className="bg-white py-28 md:py-36">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 md:px-8 lg:grid-cols-[1.2fr_1fr]">
          <SectionHeading
            title={PARTNER.statement}
            text="If you collect your car from Omoda & Jaecoo Islamabad, your home charger can be arranged at the same time."
          />
          <Reveal className="flex flex-col items-start gap-8 rounded-[2rem] bg-mint p-8 md:p-12">
            <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-lime">
              <Handshake className="h-8 w-8" />
            </span>
            {PARTNER.logos.length > 0 && (
              <div className="flex flex-wrap items-center gap-8">
                {PARTNER.logos.map((l) => (
                  <Image key={l.src} {...l} alt={l.alt} className="h-9 w-auto" />
                ))}
              </div>
            )}
            <p className="text-lg text-ink/75">Do you drive another EV or plug-in hybrid? We install for you too.</p>
            <Button href="/book" variant="dark" icon={<ArrowUpRight className="h-4 w-4" />}>
              Book installation
            </Button>
          </Reveal>
        </div>
      </section>

      <section className="bg-mint py-28 md:py-36">
        <div className="mx-auto max-w-7xl px-5 md:px-8">
          <SectionHeading title="How we work." />
          <div className="mt-14 grid gap-4 md:grid-cols-3">
            {how.map(({ icon: Icon, title, text }, i) => (
              <Reveal key={title} delay={i * 0.1}>
                <div className="h-full rounded-[2rem] bg-white p-8">
                  <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-pale text-leaf">
                    <Icon className="h-6 w-6" />
                  </span>
                  <h3 className="mt-10 text-2xl font-semibold">{title}</h3>
                  <p className="mt-3 text-muted">{text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <CtaBand />
    </main>
  );
}
