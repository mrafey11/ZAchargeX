"use client";

import { useRef } from "react";
import { onReady } from "@/lib/motion";
import { useDesktopGsap } from "@/lib/use-desktop-gsap";

/**
 * The entrance and scroll movement of a page's first section, on large screens.
 * Put it inside the <section>. It uses these classes: `hero-title`, `hero-fade`, `hero-card`, and for the
 * homepage `hero-field`. Anything with `hero-hide` waits for it (globals.css); on phones nothing waits.
 */
export default function HeroMotion({ home = false }: { home?: boolean }) {
  const marker = useRef<HTMLSpanElement>(null);

  useDesktopGsap(
    () => marker.current?.closest("section"),
    ({ gsap, SplitText }, ctx) => {
      const section = marker.current!.closest("section")!;
      // Built after web fonts load, so lines split correctly. `cancelled` stops a stale build after unmount.
      let cancelled = false;
      let split: SplitText | null = null;
      let cancelReady = () => {};
      void document.fonts.ready.then(() => {
        if (cancelled) return;
        ctx.add(() => {
          split = SplitText.create(section.querySelector(".hero-title"), { type: "lines, chars", mask: "lines" });
          gsap.set(".hero-hide", { visibility: "visible" });
          const intro = gsap
            .timeline({ paused: true, onComplete: () => split?.revert() })
            .from(split.chars, { yPercent: 120, duration: home ? 1.3 : 1.2, ease: "expo.out", stagger: home ? 0.022 : 0.02 });
          if (section.querySelector(".hero-fade")) intro.from(".hero-fade", { y: home ? 40 : 30, opacity: 0, duration: 1, ease: "expo.out", stagger: 0.08 }, 0.3);
          if (section.querySelector(".hero-card"))
            intro.from(".hero-card", home ? { y: 60, opacity: 0, rotate: 3, duration: 1.2, ease: "expo.out" } : { y: 60, opacity: 0, scale: 0.94, duration: 1.3, ease: "expo.out" }, home ? 0.5 : 0.2);
          if (home) intro.from(".hero-field-in", { opacity: 0, scale: 1.08, duration: 2, ease: "power2.out" }, 0);
          cancelReady = onReady(() => intro.play());
        });
      });

      // Scroll out: the title and card drift up, the field fades and zooms.
      const scrollTrigger = { trigger: section, start: "top top", end: "bottom top", scrub: true };
      if (section.querySelector(".hero-card")) gsap.to(".hero-card", { yPercent: home ? -40 : -12, ease: "none", scrollTrigger });
      if (home) {
        gsap.to(".hero-title", { yPercent: -30, ease: "none", scrollTrigger });
        gsap.to(".hero-field", { opacity: 0.2, scale: 1.15, ease: "none", scrollTrigger });
      }

      return () => {
        cancelled = true;
        cancelReady();
        split?.revert();
      };
    }
  );

  return <span ref={marker} hidden />;
}
