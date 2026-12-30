"use client";

import { DESKTOP_MOTION, matches } from "@/lib/motion";

const MOUSE = `${DESKTOP_MOTION} and (hover: hover) and (pointer: fine)`;

/** A card that leans a little toward the mouse. Does nothing on touch screens. */
export default function Tilt({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <div
      className={`transition-transform duration-300 ease-out ${className}`}
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse" || !matches(MOUSE)) return;
        const r = e.currentTarget.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        e.currentTarget.style.transform = `perspective(1200px) rotateX(${-y * 10}deg) rotateY(${x * 10}deg)`;
      }}
      onPointerLeave={(e) => {
        e.currentTarget.style.transform = "";
      }}
    >
      {children}
    </div>
  );
}
