"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import { MotionConfig } from "motion/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { isReady, onReady, prefersReducedMotion, setLenis } from "@/lib/motion";

gsap.registerPlugin(ScrollTrigger);

/** Lenis smooth scrolling, driven by GSAP's ticker so ScrollTrigger stays in sync. */
export default function SmoothScroll({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    const reduce = prefersReducedMotion();
    const lenis = reduce ? null : new Lenis({ duration: 1.2, smoothWheel: true });
    let tick: ((time: number) => void) | null = null;
    let unsubscribe = () => {};

    if (lenis) {
      setLenis(lenis);
      lenis.on("scroll", ScrollTrigger.update);
      tick = (time: number) => lenis.raf(time * 1000);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);

      // Hold scrolling while the preloader is on screen.
      if (!isReady()) {
        lenis.stop();
        unsubscribe = onReady(() => lenis.start());
      }
    }

    // Smooth-scroll for in-page links like "/#book" or "#book".
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as HTMLElement).closest("a[href*='#']") as HTMLAnchorElement | null;
      if (!a || a.target === "_blank" || a.pathname !== window.location.pathname || !a.hash) return;
      // getElementById, not querySelector: ids like "#1-step" are not valid CSS selectors.
      const el = document.getElementById(decodeURIComponent(a.hash.slice(1)));
      if (!el) return;
      e.preventDefault();
      history.replaceState(null, "", a.hash);
      if (lenis) lenis.scrollTo(el as HTMLElement, { offset: -24, duration: 1.6 });
      else el.scrollIntoView();
    };
    document.addEventListener("click", onClick);

    // Re-measure once web fonts have loaded (pinned sections depend on text size).
    document.fonts?.ready.then(() => ScrollTrigger.refresh());

    return () => {
      unsubscribe();
      document.removeEventListener("click", onClick);
      if (tick) gsap.ticker.remove(tick);
      lenis?.destroy();
      setLenis(null);
    };
  }, []);

  // reducedMotion="user": Framer Motion skips movement for people who ask for less motion.
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
