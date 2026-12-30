"use client";

import { useRef } from "react";
import { onReady } from "@/lib/motion";
import { useDesktopGsap } from "@/lib/use-desktop-gsap";

/** Large screens: the steps orbit the shield and light up in a loop. On phones they light up once (globals.css). */
export default function OrbitMotion() {
  const marker = useRef<HTMLSpanElement>(null);

  useDesktopGsap(
    () => marker.current?.parentElement,
    ({ gsap }) => {
      gsap.to(".orbit-ring", { rotate: 360, duration: 60, ease: "none", repeat: -1 });
      gsap.to(".orbit-node-inner", { rotate: -360, duration: 60, ease: "none", repeat: -1 });

      const nodes = gsap.utils.toArray<HTMLElement>(".orbit-node-inner");
      const tl = gsap.timeline({ repeat: -1, repeatDelay: 1.2, paused: true });
      nodes.forEach((n, i) => {
        tl.to(n, { backgroundColor: "#3ddc2a", color: "#0b1a0d", scale: 1.15, duration: 0.35, ease: "back.out(3)" }, i * 0.35);
      });
      tl.to(nodes, { backgroundColor: "#ffffff", color: "#4b5a4d", scale: 1, duration: 0.5, stagger: 0.03 }, "+=1.4");
      tl.fromTo(".orbit-core", { scale: 1 }, { scale: 1.08, duration: 0.25, yoyo: true, repeat: 1 }, nodes.length * 0.35);
      return onReady(() => tl.play());
    }
  );

  return <span ref={marker} hidden />;
}
