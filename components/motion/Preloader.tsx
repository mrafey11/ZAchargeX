"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import logo from "@/public/logo.jpeg";
import { markReady, prefersReducedMotion } from "@/lib/motion";

gsap.registerPlugin(useGSAP);

/** Full-screen intro: counter to 100, then the panel wipes up to reveal the hero. */
export default function Preloader() {
  const root = useRef<HTMLDivElement>(null);
  const count = useRef<HTMLSpanElement>(null);
  const [done, setDone] = useState(false);

  useGSAP(
    () => {
      if (prefersReducedMotion()) {
        markReady();
        setDone(true);
        return;
      }
      window.scrollTo(0, 0);

      const counter = { v: 0 };
      gsap
        .timeline({ onComplete: () => setDone(true) })
        .from(".pl-logo", { yPercent: 100, duration: 0.9, ease: "expo.out" })
        .to(
          counter,
          {
            v: 100,
            duration: 1.5,
            ease: "power2.inOut",
            onUpdate: () => {
              if (count.current) count.current.textContent = String(Math.round(counter.v)).padStart(3, "0");
            },
          },
          0.1
        )
        .to(".pl-bar", { scaleX: 1, duration: 1.5, ease: "power2.inOut" }, 0.1)
        .to(".pl-inner", { yPercent: -40, opacity: 0, duration: 0.6, ease: "power3.in" })
        .add(markReady, "-=0.15")
        .to(root.current, { clipPath: "inset(0% 0% 100% 0%)", duration: 1, ease: "expo.inOut" }, "-=0.35");
    },
    { scope: root }
  );

  if (done) return null;

  return (
    <div
      ref={root}
      className="zx-preloader fixed inset-0 z-[100] flex items-center justify-center bg-mint"
      style={{ clipPath: "inset(0% 0% 0% 0%)" }}
      aria-hidden
    >
      <noscript>
        <style>{`.zx-preloader{display:none}`}</style>
      </noscript>
      <div className="pl-inner flex w-[min(80vw,420px)] flex-col items-center">
        <div className="overflow-hidden">
          <Image src={logo} alt="" priority className="pl-logo h-auto w-full mix-blend-multiply" sizes="420px" />
        </div>
        <div className="mt-8 flex w-full items-center gap-4">
          <div className="h-[2px] flex-1 overflow-hidden rounded-full bg-ink/10">
            <div className="pl-bar h-full origin-left scale-x-0 bg-lime" />
          </div>
          <span ref={count} className="w-10 text-right font-mono text-sm tabular-nums text-muted">
            000
          </span>
        </div>
      </div>
    </div>
  );
}
