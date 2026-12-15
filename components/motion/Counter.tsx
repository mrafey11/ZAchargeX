"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { prefersReducedMotion } from "@/lib/motion";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/** Counts up to `to` when scrolled into view. Server HTML already shows the final value. */
export default function Counter({
  to,
  prefix = "",
  suffix = "",
  className = "",
  duration = 1.6,
}: {
  to: number;
  prefix?: string;
  suffix?: string;
  className?: string;
  duration?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const format = (n: number) => `${prefix}${Math.round(n).toLocaleString("en-US")}${suffix}`;

  useGSAP(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    const state = { v: 0 };
    gsap.to(state, {
      v: to,
      duration,
      ease: "power3.out",
      scrollTrigger: { trigger: el, start: "top 90%", once: true },
      onStart: () => {
        el.textContent = format(0);
      },
      onUpdate: () => {
        el.textContent = format(state.v);
      },
    });
  });

  return (
    <span ref={ref} className={`tabular-nums ${className}`}>
      {format(to)}
    </span>
  );
}
