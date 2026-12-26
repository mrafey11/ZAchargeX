"use client";

import { useRef } from "react";
import gsap from "gsap";
import { SplitText } from "gsap/SplitText";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { onReady, prefersReducedMotion } from "@/lib/motion";

gsap.registerPlugin(SplitText, ScrollTrigger, useGSAP);

const tones = {
  mint: "bg-mint",
  white: "bg-white",
  pale: "bg-pale",
  lime: "bg-lime",
};

/**
 * Hero for inner pages. Every page passes its own visual (`aside`) and tone,
 * so each one looks different while the motion language stays the same.
 */
export default function PageHero({
  title,
  lead,
  aside,
  children,
  tone = "mint",
  align = "left",
  reverse = false,
  background,
}: {
  /** Put the visual on the left and the text on the right (large screens). */
  reverse?: boolean;
  title: React.ReactNode;
  lead?: string;
  aside?: React.ReactNode;
  children?: React.ReactNode;
  tone?: keyof typeof tones;
  align?: "left" | "center";
  background?: React.ReactNode;
}) {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    (_ctx, contextSafe) => {
      const show = () => gsap.set(".hero-hide", { visibility: "visible" });
      if (prefersReducedMotion()) return show();

      // See Hero.tsx: built after fonts load, inside the context, and skipped if unmounted.
      let cancelled = false;
      let split: SplitText | null = null;
      let cancel = () => {};
      const build = contextSafe!(() => {
        if (cancelled || !root.current) return;
        split = SplitText.create(".ph-title", { type: "lines, chars", mask: "lines" });
        show();
        const tl = gsap
          .timeline({ paused: true, onComplete: () => split?.revert() })
          .from(split.chars, { yPercent: 120, duration: 1.2, ease: "expo.out", stagger: 0.02 })
          .from(".ph-fade", { y: 30, opacity: 0, duration: 1, ease: "expo.out", stagger: 0.08 }, 0.3)
          .from(".ph-aside", { y: 60, opacity: 0, scale: 0.94, duration: 1.3, ease: "expo.out" }, 0.2);
        cancel = onReady(() => tl.play());
      });
      document.fonts.ready.then(build);

      gsap.to(".ph-aside", {
        yPercent: -12,
        ease: "none",
        scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true },
      });

      return () => {
        cancelled = true;
        cancel();
        split?.revert();
      };
    },
    { scope: root }
  );

  const center = align === "center";

  return (
    <section ref={root} className={`relative overflow-hidden pb-20 pt-36 md:pb-28 md:pt-44 ${tones[tone]}`}>
      {background}
      <div
        className={`relative mx-auto grid max-w-7xl items-center gap-14 px-5 md:px-8 ${
          aside && !center ? (reverse ? "lg:grid-cols-[1fr_1.1fr]" : "lg:grid-cols-[1.1fr_1fr]") : ""
        } ${center ? "text-center" : ""}`}
      >
        <div className={center ? "mx-auto max-w-4xl" : reverse ? "lg:order-2" : ""}>
          <h1 className="ph-title hero-hide display text-[13vw] leading-[0.92] [visibility:hidden] sm:text-7xl lg:text-[6.2rem]">
            {title}
          </h1>
          {lead && (
            <p
              className={`ph-fade hero-hide mt-8 max-w-xl text-lg leading-relaxed text-ink/70 [visibility:hidden] md:text-xl ${
                center ? "mx-auto" : ""
              }`}
            >
              {lead}
            </p>
          )}
          {children && <div className={`ph-fade hero-hide mt-10 [visibility:hidden] ${center ? "flex justify-center" : ""}`}>{children}</div>}
        </div>
        {aside && <div className={`ph-aside hero-hide [visibility:hidden] ${center ? "mx-auto mt-4 w-full max-w-3xl" : ""}`}>{aside}</div>}
      </div>
    </section>
  );
}
