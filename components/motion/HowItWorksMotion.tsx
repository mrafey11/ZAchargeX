"use client";

import { useRef } from "react";
import { DESKTOP, prefersReducedMotion } from "@/lib/motion";
import { useDesktopGsap } from "@/lib/use-desktop-gsap";

/**
 * Large screens: pins the "how it works" section and scrolls its steps sideways. This stays on with reduced
 * motion too: it moves only as the user scrolls, and without it steps 4-5 would be off-screen.
 */
export default function HowItWorksMotion() {
  const marker = useRef<HTMLSpanElement>(null);

  useDesktopGsap(
    () => marker.current?.closest("section"),
    ({ gsap }) => {
      const section = marker.current!.closest("section")!;
      const reduce = prefersReducedMotion();
      const track = section.querySelector<HTMLElement>(".hiw-track")!;
      const distance = () => track.scrollWidth - window.innerWidth;

      const scroll = gsap.to(track, {
        x: () => -distance(),
        ease: "none",
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: () => `+=${distance()}`,
          scrub: reduce ? true : 1,
          pin: true,
          invalidateOnRefresh: true,
          onUpdate: (self) => gsap.set(".hiw-progress", { scaleX: self.progress }),
        },
      });
      if (reduce) return;

      // Each card's icon and number animate as the card slides into view.
      gsap.utils.toArray<HTMLElement>(".hiw-card").forEach((card) => {
        gsap.from(card.querySelector(".hiw-icon"), {
          scale: 0,
          rotate: -90,
          ease: "back.out(2)",
          duration: 0.8,
          scrollTrigger: { trigger: card, containerAnimation: scroll, start: "left 85%" },
        });
        gsap.fromTo(
          card.querySelector(".hiw-num"),
          { xPercent: 30 },
          { xPercent: -30, ease: "none", scrollTrigger: { trigger: card, containerAnimation: scroll, start: "left right", end: "right left", scrub: true } }
        );
      });
    },
    DESKTOP
  );

  return <span ref={marker} hidden />;
}
