"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { BadgeCheck, Clock, Headset, type LucideIcon } from "lucide-react";
import Counter from "@/components/motion/Counter";
import SectionHeading from "@/components/ui/SectionHeading";
import { prefersReducedMotion } from "@/lib/motion";
import { CHECKLIST } from "@/lib/content";
import { CHECKLIST_ICONS } from "@/lib/icons";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const checklist = CHECKLIST.map((c, i) => ({ ...c, icon: CHECKLIST_ICONS[i] }));

const standards: { icon: LucideIcon; value: number; suffix: string; label: string }[] = [
  { icon: Clock, value: 7, suffix: " days", label: "Installation scheduled within 7 days after payment" },
  { icon: Headset, value: 1, suffix: " day", label: "Any claim acknowledged within 1 working day" },
  { icon: BadgeCheck, value: 100, suffix: "%", label: "Jobs with a written record and safe-charging briefing" },
];

export default function Safety() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const items = gsap.utils.toArray<HTMLElement>(".safety-item");
      if (prefersReducedMotion()) {
        items.forEach((i) => i.classList.add("is-done"));
        return;
      }

      // The progress rail fills as you scroll through the list
      gsap.fromTo(
        ".safety-rail",
        { scaleY: 0 },
        { scaleY: 1, ease: "none", scrollTrigger: { trigger: ".safety-list", start: "top 65%", end: "bottom 65%", scrub: true } }
      );

      items.forEach((item) => {
        ScrollTrigger.create({
          trigger: item,
          start: "top 65%",
          onEnter: () => item.classList.add("is-done"),
          onLeaveBack: () => item.classList.remove("is-done"),
        });
      });
    },
    { scope: root }
  );

  return (
    <section ref={root} className="relative bg-white py-28 md:py-36">
      <div className="mx-auto grid max-w-7xl gap-16 px-5 md:px-8 lg:grid-cols-[1fr_1.05fr]">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <SectionHeading
            title={
              <>
                The same <span className="text-leaf">8-step standard</span> on every job.
              </>
            }
            text="A qualified lead electrician supervises and signs off every installation. No job is closed until every step is recorded."
          />
          <div className="mt-12 grid gap-4 sm:grid-cols-3">
            {standards.map(({ icon: Icon, value, suffix, label }) => (
              <div key={label} className="rounded-3xl bg-mint p-5">
                <Icon className="h-5 w-5 text-leaf" />
                <p className="display mt-4 text-4xl">
                  <Counter to={value} suffix={suffix} />
                </p>
                <p className="mt-2 text-sm leading-snug text-muted">{label}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="safety-list relative">
          <div className="absolute bottom-8 left-[11px] top-8 w-0.5 bg-ink/10" aria-hidden>
            <div className="safety-rail h-full w-full origin-top bg-lime" />
          </div>
          <ol className="relative space-y-3 pl-10">
          {checklist.map(({ icon: Icon, title, text }, i) => (
            <li
              key={title}
              className="safety-item group relative flex items-start gap-5 rounded-3xl border border-ink/10 bg-white p-5 transition-all duration-700 ease-expo [&.is-done]:border-lime/60 [&.is-done]:bg-mint"
            >
              <span
                aria-hidden
                className="absolute -left-[34px] top-1/2 h-3 w-3 -translate-y-1/2 rounded-full border-2 border-white bg-ink/20 transition-all duration-500 group-[.is-done]:scale-125 group-[.is-done]:bg-lime group-[.is-done]:shadow-[0_0_0_6px_rgba(61,220,42,0.2)]"
              />
              <span className="relative z-10 flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-ink/15 bg-white text-muted transition-all duration-500 group-[.is-done]:scale-110 group-[.is-done]:border-lime group-[.is-done]:bg-lime group-[.is-done]:text-ink">
                <Icon className="h-5 w-5" />
              </span>
              <div className="pt-1">
                <p className="font-mono text-xs text-muted">Step {String(i + 1).padStart(2, "0")}</p>
                <h3 className="mt-1 text-lg font-semibold">{title}</h3>
                <p className="mt-1 text-sm text-muted">{text}</p>
              </div>
            </li>
          ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
