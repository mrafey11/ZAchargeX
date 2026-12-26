"use client";

import { motion } from "motion/react";
import { House } from "lucide-react";
import { EASE, useReady } from "@/lib/motion";

const pins = [
  { name: "Islamabad", x: "36%", y: "32%" },
  { name: "Rawalpindi", x: "60%", y: "64%" },
];

/** Stylised map of the twin cities with pulsing pins and a connecting route. */
export default function AreaMap() {
  // Wait for the preloader, otherwise the pins pop in while still covered.
  const ready = useReady();
  return (
    <div className="relative aspect-square w-full overflow-hidden rounded-[2.5rem] bg-mint shadow-[0_40px_100px_-40px_rgba(11,26,13,0.3)]">
      <div className="dot-grid absolute inset-0" />
      <svg viewBox="0 0 400 400" className="absolute inset-0 h-full w-full" aria-hidden>
        {/* soft "roads" */}
        <path d="M20 300 C120 260 160 200 230 190 S340 120 390 60" stroke="#0b1a0d" strokeOpacity="0.12" strokeWidth="10" fill="none" strokeLinecap="round" />
        <path d="M40 110 C140 150 210 150 260 230 S320 330 380 370" stroke="#0b1a0d" strokeOpacity="0.07" strokeWidth="6" fill="none" strokeLinecap="round" />
        <path d="M200 20 C190 120 170 220 210 390" stroke="#0b1a0d" strokeOpacity="0.06" strokeWidth="4" fill="none" />
        <motion.path
          d="M144 128 C 180 170, 200 220, 240 256"
          stroke="#3ddc2a"
          strokeWidth="4"
          strokeLinecap="round"
          fill="none"
          initial={{ pathLength: 0 }}
          animate={ready ? { pathLength: 1 } : undefined}
          transition={{ duration: 1.8, delay: 1, ease: EASE }}
        />
      </svg>
      {pins.map((p, i) => (
        <motion.div
          key={p.name}
          className="absolute -translate-x-1/2 -translate-y-1/2"
          style={{ left: p.x, top: p.y }}
          initial={{ scale: 0, opacity: 0 }}
          animate={ready ? { scale: 1, opacity: 1 } : undefined}
          transition={{ type: "spring", stiffness: 260, damping: 16, delay: 0.7 + i * 0.3 }}
        >
          <span className="absolute left-1/2 top-1/2 h-32 w-32 -translate-x-1/2 -translate-y-1/2 animate-ping rounded-full bg-lime/25 [animation-duration:2.6s]" />
          <span className="absolute left-1/2 top-1/2 h-52 w-52 -translate-x-1/2 -translate-y-1/2 rounded-full bg-lime/10" />
          <span className="relative flex h-14 w-14 items-center justify-center rounded-2xl bg-lime text-ink shadow-[0_0_0_6px_white,0_14px_40px_rgba(61,220,42,0.6)]">
            <House className="h-6 w-6" />
          </span>
          <span className="absolute left-[4.5rem] top-1/2 -translate-y-1/2 whitespace-nowrap rounded-full bg-ink px-4 py-2 text-sm font-semibold text-white">
            {p.name}
          </span>
        </motion.div>
      ))}
    </div>
  );
}
