"use client";

import { useEffect, useRef } from "react";
import { useDesktopGsap } from "@/lib/use-desktop-gsap";

/** Ticks off each safety step as it passes a point 65% down the screen, and fills the line beside them. */
export default function SafetyMotion() {
  const marker = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const items = [...marker.current!.parentElement!.querySelectorAll(".safety-item")];
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach(({ target, isIntersecting, boundingClientRect }) => {
          const done = isIntersecting || boundingClientRect.top < 0;
          target.classList.toggle("is-done", done);
          // A fast flick can jump right over some steps.
          if (done) items.slice(0, items.indexOf(target)).forEach((item) => item.classList.add("is-done"));
        }),
      { rootMargin: "0px 0px -35%" }
    );
    items.forEach((item) => observer.observe(item));
    return () => observer.disconnect();
  }, []);

  // On phones the line is a CSS scroll animation (.rail-fill in globals.css).
  useDesktopGsap(
    () => marker.current?.parentElement,
    ({ gsap }) => {
      gsap.fromTo(
        ".safety-rail",
        { scaleY: 0 },
        { scaleY: 1, ease: "none", scrollTrigger: { trigger: marker.current!.parentElement, start: "top 65%", end: "bottom 65%", scrub: true } }
      );
    }
  );

  return <span ref={marker} hidden />;
}
