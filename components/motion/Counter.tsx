"use client";

import { useRef } from "react";
import { onReady } from "@/lib/motion";
import { useDesktopGsap } from "@/lib/use-desktop-gsap";

/** Counts up to `to` when scrolled into view (large screens). The HTML already holds the final value. */
export default function Counter({ to, suffix = "", className = "" }: { to: number; suffix?: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const format = (n: number) => `${Math.round(n).toLocaleString("en-US")}${suffix}`;

  useDesktopGsap(
    () => ref.current,
    ({ gsap, ScrollTrigger }) => {
      const el = ref.current!;
      const state = { v: 0 };
      const tween = gsap.to(state, {
        v: to,
        duration: 1.6,
        ease: "power3.out",
        paused: true,
        onUpdate: () => {
          el.textContent = format(state.v);
        },
      });
      // Count only once it is on screen and the preloader has gone.
      let cancelReady = () => {};
      ScrollTrigger.create({ trigger: el, start: "top 90%", once: true, onEnter: () => (cancelReady = onReady(() => tween.play())) });
      return () => {
        cancelReady();
        el.textContent = format(to);
      };
    }
  );

  return (
    <span ref={ref} className={`tabular-nums ${className}`}>
      {format(to)}
    </span>
  );
}
