"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { prefersReducedMotion } from "@/lib/motion";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/**
 * Infinite marquee. It speeds up with scroll velocity and flips direction
 * with scroll direction.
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

  useGSAP(
    () => {
      const el = track.current;
      if (!el || prefersReducedMotion()) return;

      let x = 0;
      let dir = reverse ? 1 : -1;
      let boost = 0;

      const st = ScrollTrigger.create({
        onUpdate(self) {
          boost = Math.min(Math.abs(self.getVelocity()) / 250, 10);
          dir = (self.direction === 1 ? -1 : 1) * (reverse ? -1 : 1);
        },
      });

      const tick = (_t: number, dt: number) => {
        const half = el.scrollWidth / 2;
        if (!half) return;
        x += dir * speed * (1 + boost) * (dt / 1000);
        boost *= 0.93;
        if (x <= -half) x += half;
        if (x > 0) x -= half;
        gsap.set(el, { x });
      };
      gsap.ticker.add(tick);

      return () => {
        gsap.ticker.remove(tick);
        st.kill();
      };
    },
    { dependencies: [speed, reverse] }
  );

  return (
    <div className={`overflow-hidden ${className}`}>
      <div ref={track} className="flex w-max will-change-transform">
        <div className="flex shrink-0 items-center">{children}</div>
        <div className="flex shrink-0 items-center" aria-hidden>
          {children}
        </div>
      </div>
    </div>
  );
}
