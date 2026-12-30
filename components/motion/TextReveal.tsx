"use client";

import { useRef } from "react";
import { DESKTOP_MOTION, onReady } from "@/lib/motion";
import { useDesktopGsap } from "@/lib/use-desktop-gsap";
import { useReveal } from "@/lib/use-reveal";

type Props = {
  as?: "h1" | "h2" | "h3" | "p" | "div";
  children: React.ReactNode;
  className?: string;
  delay?: number;
};

/**
 * Headline reveal. On large screens whole lines slide up through a mask (GSAP SplitText), never before the
 * preloader has finished. On phones the headline simply rises in.
 */
export default function TextReveal({ as = "h2", children, className = "", delay = 0 }: Props) {
  const ref = useRef<HTMLElement>(null);
  useReveal(ref, DESKTOP_MOTION);

  useDesktopGsap(
    () => ref.current,
    ({ gsap, ScrollTrigger, SplitText }) => {
      const el = ref.current!;
      let cancelReady = () => {};
      let trigger: ScrollTrigger | null = null;
      let played = false;
      const split = SplitText.create(el, {
        type: "lines",
        mask: "lines",
        autoSplit: true,
        // autoSplit re-runs this on resize / font load. Once the reveal has played,
        // re-splits must not hide the text again, and old triggers must not pile up.
        onSplit(self) {
          el.classList.remove("reveal-pending");
          trigger?.kill();
          trigger = null;
          if (played) return;
          const tween = gsap.from(self.lines, { yPercent: 115, rotate: 2, duration: 1.2, ease: "expo.out", stagger: 0.1, delay, paused: true });
          trigger = ScrollTrigger.create({
            trigger: el,
            start: "top 88%",
            once: true,
            onEnter: () => {
              cancelReady = onReady(() => {
                played = true;
                tween.play();
              });
            },
          });
          return tween;
        },
      });
      return () => {
        cancelReady();
        trigger?.kill();
        split.revert();
      };
    }
  );

  const Tag = as as React.ElementType;
  return (
    <Tag ref={ref} className={`reveal reveal-pending ${className}`}>
      {children}
    </Tag>
  );
}
