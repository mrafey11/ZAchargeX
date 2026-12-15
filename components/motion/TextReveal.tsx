"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";
import { onReady, prefersReducedMotion } from "@/lib/motion";

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);

type Props = {
  as?: "h1" | "h2" | "h3" | "p" | "div";
  children: React.ReactNode;
  className?: string;
  delay?: number;
  /** "lines" slides whole lines up through a mask; "chars" staggers letters. */
  by?: "lines" | "chars";
};

/**
 * Masked text reveal (GSAP SplitText). Plays when scrolled into view,
 * and never before the preloader has finished.
 */
export default function TextReveal({ as = "h2", children, className = "", delay = 0, by = "lines" }: Props) {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      if (prefersReducedMotion()) {
        el.classList.remove("reveal-pending");
        return;
      }

      let cancelReady = () => {};
      const split = SplitText.create(el, {
        type: by === "chars" ? "lines, chars" : "lines",
        mask: "lines",
        autoSplit: true,
        onSplit(self) {
          el.classList.remove("reveal-pending");
          const tween = gsap.from(by === "chars" ? self.chars : self.lines, {
            yPercent: 115,
            rotate: by === "chars" ? 0 : 2,
            duration: by === "chars" ? 0.9 : 1.2,
            ease: "expo.out",
            stagger: by === "chars" ? 0.018 : 0.1,
            delay,
            paused: true,
          });
          ScrollTrigger.create({
            trigger: el,
            start: "top 88%",
            once: true,
            onEnter: () => {
              cancelReady = onReady(() => tween.play());
            },
          });
          return tween;
        },
      });
      return () => {
        cancelReady();
        split.revert();
      };
    },
    { scope: ref }
  );

  const Tag = as as React.ElementType;
  return (
    <Tag ref={ref} className={`reveal-pending ${className}`}>
      {children}
    </Tag>
  );
}
