"use client";

import { useEffect, useRef } from "react";
import { DESKTOP_MOTION, matches } from "@/lib/motion";

/**
 * Interactive dot field for the hero, Lusion style but light, in 2D canvas.
 * - Dots ripple with a slow wave.
 * - Dots near the pointer are pushed away and glow lime.
 * - A "charge pulse" ring expands from the bottom right every few seconds.
 * Phones get one still frame of it, so it costs nothing while scrolling.
 */
export default function EnergyField({ className = "" }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const still = !matches(DESKTOP_MOTION);
    const GAP = 26;
    const RADIUS = 170;
    let w = 0;
    let h = 0;
    let dots: { x: number; y: number }[] = [];
    const mouse = { x: -9999, y: -9999, tx: -9999, ty: -9999 };
    let raf = 0;
    let running = false;
    const start = performance.now();

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = rect.width;
      h = rect.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      dots = [];
      for (let y = GAP / 2; y < h; y += GAP) for (let x = GAP / 2; x < w; x += GAP) dots.push({ x, y });
      if (still) draw(2200);
    };

    const draw = (t: number) => {
      ctx.clearRect(0, 0, w, h);
      mouse.x += (mouse.tx - mouse.x) * 0.12;
      mouse.y += (mouse.ty - mouse.y) * 0.12;

      const ox = w * 0.82;
      const oy = h * 0.78;
      const maxR = Math.hypot(w, h);
      const pulseR = ((t * 0.32) % (maxR + 400)) - 100;

      for (const d of dots) {
        const dx = d.x - mouse.x;
        const dy = d.y - mouse.y;
        const dist = Math.hypot(dx, dy) || 1;
        const near = Math.max(0, 1 - dist / RADIUS);

        const pd = Math.hypot(d.x - ox, d.y - oy);
        const pulse = Math.max(0, 1 - Math.abs(pd - pulseR) / 60) * 0.8;

        const wave = Math.sin(d.x * 0.011 + t * 0.0011) * Math.cos(d.y * 0.013 + t * 0.0008);
        const glow = Math.max(near, pulse);

        const px = d.x + (dx / dist) * near * near * 34;
        const py = d.y + (dy / dist) * near * near * 34 + wave * 3;
        const size = 1 + (wave + 1) * 0.4 + glow * 2.6;

        ctx.fillStyle =
          glow > 0.04 ? `rgba(61,220,42,${0.3 + glow * 0.7})` : `rgba(11,26,13,${0.09 + (wave + 1) * 0.045})`;
        ctx.beginPath();
        ctx.arc(px, py, size, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const loop = () => {
      draw(performance.now() - start);
      raf = requestAnimationFrame(loop);
    };
    const play = () => {
      if (running) return;
      running = true;
      raf = requestAnimationFrame(loop);
    };
    const pause = () => {
      running = false;
      cancelAnimationFrame(raf);
    };

    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      mouse.tx = e.clientX - r.left;
      mouse.ty = e.clientY - r.top;
    };
    const onLeave = () => {
      mouse.tx = -9999;
      mouse.ty = -9999;
    };

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    if (still) return () => ro.disconnect();

    const io = new IntersectionObserver(([entry]) => (entry.isIntersecting ? play() : pause()));
    io.observe(canvas);
    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);

    return () => {
      pause();
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden className={`pointer-events-none block h-full w-full ${className}`} />;
}
