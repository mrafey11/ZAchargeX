"use client";

import { useRef, useState } from "react";
import { STEPS } from "@/lib/content";
import { STEP_ICONS } from "@/lib/icons";
import { DESKTOP } from "@/lib/motion";
import { useDesktopGsap } from "@/lib/use-desktop-gsap";

const R = 46;
const C = 2 * Math.PI * R;

/** Large screens: a sticky panel that shows the step being read, with a ring for the progress. */
export default function StoryPanel() {
  const root = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const Icon = STEP_ICONS[active];

  useDesktopGsap(
    () => root.current?.closest("section"),
    ({ gsap, ScrollTrigger }) => {
      gsap.utils.toArray<HTMLElement>(".story-step").forEach((el, i) => {
        ScrollTrigger.create({ trigger: el, start: "top 55%", end: "bottom 55%", onToggle: (self) => self.isActive && setActive(i) });
      });
      gsap.fromTo(
        ".story-ring",
        { strokeDashoffset: C },
        { strokeDashoffset: 0, ease: "none", scrollTrigger: { trigger: ".story-list", start: "top 55%", end: "bottom 55%", scrub: true } }
      );
    },
    DESKTOP
  );

  return (
    <div ref={root} className="hidden lg:block">
      <div className="sticky top-28 flex aspect-square flex-col justify-between overflow-hidden rounded-[2.5rem] bg-mint p-10">
        <div className="flex items-center justify-between">
          <p className="font-mono text-sm text-muted">
            Step <span className="text-ink">{String(active + 1).padStart(2, "0")}</span> / 05
          </p>
          <svg viewBox="0 0 100 100" className="h-14 w-14 -rotate-90" aria-hidden>
            <circle cx="50" cy="50" r={R} fill="none" stroke="rgba(11,26,13,0.1)" strokeWidth="6" />
            <circle className="story-ring" cx="50" cy="50" r={R} fill="none" stroke="#3ddc2a" strokeWidth="6" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C} />
          </svg>
        </div>

        <div className="relative flex flex-1 items-center justify-center">
          <span aria-hidden className="absolute h-56 w-56 rounded-full bg-lime/15 blur-2xl" />
          <span key={active} className="pop-in relative flex h-32 w-32 items-center justify-center rounded-[2rem] bg-lime text-ink shadow-[0_30px_60px_-20px_rgba(61,220,42,0.7)] max-lg:shadow-lift">
            <Icon className="h-14 w-14" strokeWidth={1.5} />
          </span>
        </div>

        <div className="overflow-hidden">
          <p key={active} className="slide-up display text-4xl">
            {STEPS[active].title}
          </p>
        </div>
      </div>
    </div>
  );
}
