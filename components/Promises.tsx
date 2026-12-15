"use client";

import { useRef } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "motion/react";
import { Car, Check, Headset, House, PlugZap, ReceiptText, ShieldCheck } from "lucide-react";
import { SITE } from "@/lib/site";
import { EASE, hasFinePointer } from "@/lib/motion";
import SectionHeading from "@/components/ui/SectionHeading";

/** Four promises as a bento grid. Each card has its own small animated illustration. */
export default function Promises() {
  return (
    <section className="bg-white py-28 md:py-36">
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <SectionHeading
          title={
            <>
              Four things you can <span className="text-leaf">count on.</span>
            </>
          }
          text="Whoever you speak to and whichever home we visit, these stay the same."
        />

        <div className="mt-16 grid gap-4 md:grid-cols-6">
          <Card index={0} className="bg-mint md:col-span-4" title="One booking at delivery" text="Charging is arranged when you collect your vehicle, so you're ready on day one.">
            <DeliveryVisual />
          </Card>
          <Card index={1} className="bg-pale md:col-span-2" title="Transparent pricing" text="A fixed service charge, and a written quote for any extra work before it starts.">
            <ReceiptVisual />
          </Card>
          <Card index={2} className="bg-mint md:col-span-2" title="Safe installation" text="Every job follows the same safety standard and is tested before handover.">
            <ShieldVisual />
          </Card>
          <Card index={3} className="bg-lime md:col-span-4" title="One point of contact" text="ZA ChargeX handles your questions, scheduling and any claim, start to finish.">
            <ChatVisual />
          </Card>
        </div>
      </div>
    </section>
  );
}

function Card({
  index,
  title,
  text,
  className,
  children,
}: {
  index: number;
  title: string;
  text: string;
  className: string;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const mx = useMotionValue(0.5);
  const my = useMotionValue(0.5);
  const rotateX = useSpring(useTransform(my, [0, 1], [5, -5]), { stiffness: 200, damping: 20 });
  const rotateY = useSpring(useTransform(mx, [0, 1], [-5, 5]), { stiffness: 200, damping: 20 });

  const onMove = (e: React.PointerEvent) => {
    if (!ref.current || !hasFinePointer()) return;
    const r = ref.current.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width);
    my.set((e.clientY - r.top) / r.height);
  };
  const onLeave = () => {
    mx.set(0.5);
    my.set(0.5);
  };

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 50 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.9, delay: (index % 2) * 0.12, ease: EASE }}
      style={{ rotateX, rotateY, transformPerspective: 1200 }}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      className={`group flex min-h-[420px] flex-col justify-between overflow-hidden rounded-[2rem] p-7 md:p-10 ${className}`}
    >
      <div className="relative flex flex-1 items-center justify-center py-6">{children}</div>
      <div>
        <h3 className="display text-3xl md:text-4xl">{title}</h3>
        <p className="mt-3 max-w-md text-ink/70">{text}</p>
      </div>
    </motion.div>
  );
}

const inView = { once: true, margin: "-80px" } as const;

function DeliveryVisual() {
  return (
    <div className="flex w-full max-w-lg items-center gap-3">
      <Node icon={<Car className="h-6 w-6" />} label="Showroom" />
      <div className="relative h-px flex-1 overflow-visible">
        <div className="absolute inset-0 border-t-2 border-dashed border-ink/15" />
        <motion.div
          className="absolute inset-y-0 left-0 border-t-2 border-lime"
          initial={{ width: "0%" }}
          whileInView={{ width: "100%" }}
          viewport={inView}
          transition={{ duration: 1.6, delay: 0.4, ease: EASE }}
        />
        <motion.span
          className="absolute -top-[7px] flex h-3.5 w-3.5 rounded-full bg-lime shadow-[0_0_0_6px_rgba(61,220,42,0.2)]"
          initial={{ left: "0%" }}
          whileInView={{ left: "calc(100% - 14px)" }}
          viewport={inView}
          transition={{ duration: 1.6, delay: 0.4, ease: EASE }}
        />
        <span className="absolute -top-9 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-ink px-3 py-1 text-xs font-semibold text-white">
          Day one
        </span>
      </div>
      <Node icon={<House className="h-6 w-6" />} label="Your home" accent badge={<PlugZap className="h-3.5 w-3.5" />} />
    </div>
  );
}

function Node({ icon, label, accent, badge }: { icon: React.ReactNode; label: string; accent?: boolean; badge?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-3">
      <span className={`relative flex h-16 w-16 items-center justify-center rounded-2xl ${accent ? "bg-lime" : "bg-white"} text-ink shadow-sm`}>
        {icon}
        {badge && (
          <span className="absolute -right-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full bg-ink text-lime">{badge}</span>
        )}
      </span>
      <span className="text-xs font-semibold uppercase tracking-wider text-muted">{label}</span>
    </div>
  );
}

function ReceiptVisual() {
  const rows = [
    { k: "Service charge", v: SITE.price },
    { k: "Extras", v: "Quoted in writing" },
  ];
  return (
    <motion.div
      initial={{ rotate: -6, y: 30 }}
      whileInView={{ rotate: -3, y: 0 }}
      viewport={inView}
      transition={{ duration: 1, ease: EASE }}
      className="w-full max-w-[260px] rounded-2xl bg-white p-5 shadow-[0_20px_50px_-20px_rgba(11,26,13,0.3)] transition-transform duration-500 group-hover:rotate-0"
    >
      <div className="flex items-center gap-2 text-sm font-semibold">
        <ReceiptText className="h-4 w-4 text-leaf" /> Your quote
      </div>
      <div className="mt-4 space-y-3 border-t border-dashed border-ink/15 pt-4 text-sm">
        {rows.map((r, i) => (
          <motion.div
            key={r.k}
            initial={{ opacity: 0, x: -10 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={inView}
            transition={{ delay: 0.4 + i * 0.15 }}
            className="flex justify-between gap-3"
          >
            <span className="text-muted">{r.k}</span>
            <span className="text-right font-semibold">{r.v}</span>
          </motion.div>
        ))}
      </div>
      <div className="mt-4 flex justify-between border-t border-ink/10 pt-3 text-sm">
        <span className="text-muted">Surprises</span>
        <span className="font-mono font-semibold text-leaf">0</span>
      </div>
    </motion.div>
  );
}

function ShieldVisual() {
  return (
    <div className="relative flex h-48 w-48 items-center justify-center">
      {[0, 1, 2].map((i) => (
        <motion.span
          key={i}
          className="absolute inset-0 rounded-full border border-lime"
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: [0.5, 1.15], opacity: [0.7, 0] }}
          transition={{ duration: 3, repeat: Infinity, delay: i, ease: "easeOut" }}
        />
      ))}
      <motion.span
        initial={{ scale: 0 }}
        whileInView={{ scale: 1 }}
        viewport={inView}
        transition={{ type: "spring", stiffness: 220, damping: 14, delay: 0.2 }}
        className="relative flex h-24 w-24 items-center justify-center rounded-[1.75rem] bg-lime text-ink shadow-[0_20px_50px_-10px_rgba(61,220,42,0.6)]"
      >
        <ShieldCheck className="h-11 w-11" strokeWidth={1.75} />
      </motion.span>
      {["Tested", "Earthed", "Signed off"].map((t, i) => (
        <motion.span
          key={t}
          initial={{ opacity: 0, scale: 0.6 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={inView}
          transition={{ delay: 0.6 + i * 0.15, ease: EASE }}
          className={`absolute flex items-center gap-1 whitespace-nowrap rounded-full bg-white px-2.5 py-1 text-xs font-semibold shadow-md ${
            ["-left-6 top-4", "-right-8 top-1/2", "bottom-0 left-2"][i]
          }`}
        >
          <Check className="h-3 w-3 text-leaf" strokeWidth={3} /> {t}
        </motion.span>
      ))}
    </div>
  );
}

function ChatVisual() {
  const bubble = { initial: { opacity: 0, y: 16, scale: 0.95 }, whileInView: { opacity: 1, y: 0, scale: 1 }, viewport: inView };
  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <motion.div {...bubble} transition={{ duration: 0.6, delay: 0.2, ease: EASE }} className="self-end rounded-3xl rounded-br-md bg-white px-5 py-3 text-sm shadow-sm">
        Who do I call if something&apos;s wrong?
      </motion.div>
      <motion.div
        {...bubble}
        transition={{ duration: 0.6, delay: 0.8, ease: EASE }}
        className="flex items-start gap-3 self-start rounded-3xl rounded-bl-md bg-ink px-5 py-3 text-sm text-white"
      >
        <Headset className="mt-0.5 h-4 w-4 shrink-0 text-lime" />
        Just us. Every claim is acknowledged within 1 working day.
      </motion.div>
      <motion.span
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={inView}
        transition={{ delay: 1.4 }}
        className="ml-2 flex items-center gap-1.5 text-xs font-semibold text-ink/60"
      >
        <span className="h-1.5 w-1.5 rounded-full bg-ink" /> ZA ChargeX team
      </motion.span>
    </div>
  );
}
