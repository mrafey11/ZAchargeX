"use client";

import { useEffect, useState } from "react";
import { Zap } from "lucide-react";
import { DESKTOP_MOTION, getLenis, matches } from "@/lib/motion";
import { refreshScroll } from "@/lib/use-desktop-gsap";

// False for the first page load (the preloader covers that), true for in-app navigations.
let hasNavigated = false;

/**
 * Page transition on large screens: a lime curtain lifts away and the new page rises in.
 * Phones show the new page at once. Remounts on every navigation.
 */
export default function Template({ children }: { children: React.ReactNode }) {
  const [animate, setAnimate] = useState(() => hasNavigated && matches(DESKTOP_MOTION));

  useEffect(() => {
    hasNavigated = true;
    getLenis()?.scrollTo(0, { immediate: true, force: true });
  }, []);

  return (
    <>
      {animate && (
        <div aria-hidden className="page-curtain pointer-events-none fixed inset-0 z-[95] flex items-center justify-center bg-lime">
          <span className="page-mark flex h-16 w-16 items-center justify-center rounded-2xl bg-ink text-lime">
            <Zap className="h-8 w-8 fill-lime" />
          </span>
        </div>
      )}
      <div
        className={animate ? "page-rise" : undefined}
        onAnimationEnd={(e) => {
          if (e.target !== e.currentTarget) return;
          setAnimate(false);
          refreshScroll();
        }}
      >
        {children}
      </div>
    </>
  );
}
