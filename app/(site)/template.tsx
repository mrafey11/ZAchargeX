"use client";

import { useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { Zap } from "lucide-react";
import { getLenis, prefersReducedMotion } from "@/lib/motion";

gsap.registerPlugin(ScrollTrigger, useGSAP);

// False for the first page load (the preloader covers that), true for in-app navigations.
let hasNavigated = false;

/** Page transition: a lime curtain lifts away and the new page rises in. Remounts on every navigation. */
export default function Template({ children }: { children: React.ReactNode }) {
  const [animate] = useState(() => hasNavigated && !prefersReducedMotion());
  const curtain = useRef<HTMLDivElement>(null);
  const page = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    hasNavigated = true;
    getLenis()?.scrollTo(0, { immediate: true, force: true });
    if (!animate) return;

    gsap
      .timeline({ onComplete: () => ScrollTrigger.refresh() })
      .fromTo(curtain.current, { clipPath: "inset(0% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 100% 0%)", duration: 1, ease: "expo.inOut" }, 0.1)
      .from(".tpl-mark", { scale: 0, rotate: -30, duration: 0.5, ease: "back.out(2)" }, 0)
      .from(page.current, { y: 80, duration: 1.2, ease: "expo.out", clearProps: "transform" }, 0.35);
  });

  return (
    <>
      {animate && (
        <div ref={curtain} aria-hidden className="pointer-events-none fixed inset-0 z-[95] flex items-center justify-center bg-lime">
          <span className="tpl-mark flex h-16 w-16 items-center justify-center rounded-2xl bg-ink text-lime">
            <Zap className="h-8 w-8 fill-lime" />
          </span>
        </div>
      )}
      <div ref={page}>{children}</div>
    </>
  );
}
