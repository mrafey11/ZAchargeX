"use client";

import { useEffect, useRef } from "react";
import { useDesktopGsap } from "@/lib/use-desktop-gsap";

/**
 * Infinite marquee. On large screens it speeds up and turns with the scroll (GSAP).
 * On phones it is one plain CSS animation (globals.css) that only runs while it is on screen.
 */
export default function Marquee({
  children,
  speed = 60,
  reverse = false,
  className = "",
}: {
  children: React.ReactNode;
  /** pixels per second at rest */
  speed?: number;
  reverse?: boolean;
  className?: string;
}) {
  const track = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !el.style.animationDuration) el.style.animationDuration = `${el.scrollWidth / 2 / speed}s`;
      el.toggleAttribute("data-run", entry.isIntersecting);
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [speed]);

  useDesktopGsap(
    () => track.current,
    ({ gsap, ScrollTrigger }) => {
      const el = track.current!;
      const rest = reverse ? 1 : -1;
      let x = 0;
      let dir = rest;
      let boost = 0;
      ScrollTrigger.create({
        onUpdate(self) {
          boost = Math.min(Math.abs(self.getVelocity()) / 250, 10);
          dir = (self.direction === 1 ? 1 : -1) * rest;
        },
      });
      let half = el.scrollWidth / 2;
      const resize = new ResizeObserver(() => (half = el.scrollWidth / 2));
      resize.observe(el);
      const tick = (_t: number, dt: number) => {
        if (!half || !el.hasAttribute("data-run")) return;
        x += dir * speed * (1 + boost) * (dt / 1000);
        boost *= 0.93;
        if (x <= -half) x += half;
        if (x > 0) x -= half;
        gsap.set(el, { x });
      };
      gsap.ticker.add(tick);
      return () => {
        gsap.ticker.remove(tick);
        resize.disconnect();
      };
    }
  );

  return (
    <div className={`overflow-hidden ${className}`}>
      <div ref={track} className={`marquee flex w-max ${reverse ? "marquee-reverse" : ""}`}>
        <div className="flex shrink-0 items-center">{children}</div>
        <div className="flex shrink-0 items-center" aria-hidden>
          {children}
        </div>
      </div>
    </div>
  );
}
