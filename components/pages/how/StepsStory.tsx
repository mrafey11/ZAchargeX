"use client";

import { useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { AnimatePresence, motion } from "motion/react";
import { Check } from "lucide-react";
import { STEPS } from "@/lib/content";
import { STEP_ICONS } from "@/lib/icons";
import { EASE } from "@/lib/motion";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/**
 * Scrollytelling: the left panel sticks and swaps to the step you're reading;
 * a ring tracks progress through all five steps.
 */
export default function StepsStory() {
  const root = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const Icon = STEP_ICONS[active];
  const R = 46;
  const C = 2 * Math.PI * R;

  useGSAP(
    () => {
      gsap.utils.toArray<HTMLElement>(".story-step").forEach((el, i) => {
        ScrollTrigger.create({
          trigger: el,
          start: "top 55%",
          end: "bottom 55%",
          onToggle: (self) => self.isActive && setActive(i),
        });
        gsap.from(el.querySelectorAll(".story-fade"), {
          y: 30,
          opacity: 0,
          duration: 0.9,
          ease: "expo.out",
          stagger: 0.08,
          scrollTrigger: { trigger: el, start: "top 75%" },
        });
      });
      gsap.fromTo(
        ".story-ring",
        { strokeDashoffset: C },
        {
          strokeDashoffset: 0,
          ease: "none",
          scrollTrigger: { trigger: ".story-list", start: "top 55%", end: "bottom 55%", scrub: true },
        }
      );
    },
    { scope: root }
  );

  return (
    <section ref={root} className="bg-white py-12 md:py-36">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 md:px-8 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
        {/* Sticky panel */}
        <div className="hidden lg:block">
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
              <AnimatePresence mode="wait">
                <motion.span
                  key={active}
                  initial={{ scale: 0.4, rotate: -25, opacity: 0 }}
                  animate={{ scale: 1, rotate: 0, opacity: 1 }}
                  exit={{ scale: 0.4, rotate: 25, opacity: 0 }}
                  transition={{ duration: 0.5, ease: EASE }}
                  className="relative flex h-32 w-32 items-center justify-center rounded-[2rem] bg-lime text-ink shadow-[0_30px_60px_-20px_rgba(61,220,42,0.7)]"
                >
                  <Icon className="h-14 w-14" strokeWidth={1.5} />
                </motion.span>
              </AnimatePresence>
            </div>

            <div className="overflow-hidden">
              <AnimatePresence mode="wait">
                <motion.p
                  key={active}
                  initial={{ y: "100%" }}
                  animate={{ y: 0 }}
                  exit={{ y: "-100%" }}
                  transition={{ duration: 0.45, ease: EASE }}
                  className="display text-4xl"
                >
                  {STEPS[active].title}
                </motion.p>
              </AnimatePresence>
            </div>
          </div>
        </div>

        {/* Steps */}
        <ol className="story-list">
          {STEPS.map((s, i) => {
            const StepIcon = STEP_ICONS[i];
            return (
              <li key={s.title} className="story-step flex flex-col justify-center border-b border-ink/10 py-12 last:border-0 lg:min-h-[70vh] lg:py-16">
                <div className="story-fade flex items-center gap-4">
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-pale text-leaf lg:hidden">
                    <StepIcon className="h-6 w-6" />
                  </span>
                  <span className="font-mono text-sm text-muted">Step {String(i + 1).padStart(2, "0")}</span>
                </div>
                <h2 className="story-fade display mt-4 text-5xl md:text-6xl">{s.title}</h2>
                <p className="story-fade mt-5 max-w-lg text-xl leading-relaxed text-ink/70">{s.text}</p>
                <ul className="mt-8 space-y-3">
                  {s.details.map((d) => (
                    <li key={d} className="story-fade flex items-center gap-3">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-lime">
                        <Check className="h-3.5 w-3.5" strokeWidth={3} />
                      </span>
                      {d}
                    </li>
                  ))}
                </ul>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
