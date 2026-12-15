"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { Check, ShieldCheck } from "lucide-react";
import { CHECKLIST } from "@/lib/content";
import { CHECKLIST_ICONS } from "@/lib/icons";
import { onReady, prefersReducedMotion } from "@/lib/motion";

gsap.registerPlugin(useGSAP);

/** Safety hero: the 8 steps orbit a shield and light up one after another, on a loop. */
export default function ShieldOrbit() {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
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
    },
    { scope: root }
  );

  return (
    <div ref={root} className="relative mx-auto aspect-square w-full max-w-[520px]">
      <div className="absolute inset-[6%] rounded-full border border-dashed border-ink/15" />
      <div className="absolute inset-[22%] rounded-full bg-white/60" />
      <div className="orbit-ring absolute inset-[6%]">
        {CHECKLIST.map((c, i) => {
          const Icon = CHECKLIST_ICONS[i];
          const angle = (i / CHECKLIST.length) * Math.PI * 2 - Math.PI / 2;
          return (
            <div
              key={c.title}
              className="absolute -translate-x-1/2 -translate-y-1/2"
              style={{ left: `${50 + 50 * Math.cos(angle)}%`, top: `${50 + 50 * Math.sin(angle)}%` }}
            >
              <span
                title={c.title}
                className="orbit-node-inner flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-muted shadow-[0_10px_30px_-10px_rgba(11,26,13,0.3)] md:h-14 md:w-14"
              >
                <Icon className="h-5 w-5 md:h-6 md:w-6" />
              </span>
            </div>
          );
        })}
      </div>
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="orbit-core flex h-36 w-36 flex-col items-center justify-center rounded-[2.5rem] bg-ink text-lime shadow-[0_30px_80px_-20px_rgba(11,26,13,0.6)] md:h-44 md:w-44">
          <ShieldCheck className="h-14 w-14 md:h-16 md:w-16" strokeWidth={1.5} />
          <span className="mt-2 inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-white/80">
            <Check className="h-3 w-3 text-lime" strokeWidth={3} /> 8 of 8
          </span>
        </div>
      </div>
    </div>
  );
}
