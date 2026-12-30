"use client";

import { useEffect } from "react";
import { getLenis, isReady, onReady, prefersReducedMotion, setLenis } from "@/lib/motion";
import { useDesktopGsap } from "@/lib/use-desktop-gsap";

/** Lenis smooth wheel scrolling on large screens. Phones keep their own native scrolling. */
export default function SmoothScroll() {
  useDesktopGsap(
    () => document.documentElement,
    ({ gsap, ScrollTrigger, Lenis }) => {
      const lenis = new Lenis({ duration: 1.2, smoothWheel: true });
      setLenis(lenis);
      lenis.on("scroll", ScrollTrigger.update);
      // Driven by GSAP's ticker so ScrollTrigger stays in sync.
      const tick = (time: number) => lenis.raf(time * 1000);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);

      // Hold scrolling while the preloader is on screen.
      let unsubscribe = () => {};
      if (!isReady()) {
        lenis.stop();
        unsubscribe = onReady(() => lenis.start());
      }
      return () => {
        unsubscribe();
        gsap.ticker.remove(tick);
        lenis.destroy();
        setLenis(null);
      };
    }
  );

  // Smooth-scroll for in-page links like "/#book" or "#book".
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as HTMLElement).closest("a[href*='#']") as HTMLAnchorElement | null;
      if (!a || a.target === "_blank" || a.pathname !== window.location.pathname || !a.hash) return;
      // getElementById, not querySelector: ids like "#1-step" are not valid CSS selectors.
      const el = document.getElementById(decodeURIComponent(a.hash.slice(1)));
      if (!el) return;
      e.preventDefault();
      history.replaceState(null, "", a.hash);
      const lenis = getLenis();
      if (lenis) lenis.scrollTo(el, { offset: -24, duration: 1.6 });
      else el.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth" });
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  return null;
}
