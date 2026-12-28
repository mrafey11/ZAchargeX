"use client";

import { motion } from "motion/react";
import { Cable, Wrench, Zap } from "lucide-react";
import { EASE } from "@/lib/motion";

const layers = [
  { icon: Zap, text: "Earthing", tone: "bg-lime", width: "w-[78%]" },
  { icon: Cable, text: "Material", tone: "bg-pale", width: "w-[89%]" },
  { icon: Wrench, text: "Labour", tone: "bg-ink text-white", width: "w-full" },
];

/** Each package builds on the one before it. */
export default function PackageStack() {
  return (
    <div className="mx-auto flex w-full max-w-md flex-col items-center gap-3" aria-hidden>
      {layers.map(({ icon: Icon, text, tone, width }, i) => (
        <motion.div
          key={text}
          initial={{ y: -40, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.9, delay: 0.9 - i * 0.25, ease: EASE }}
          className={`flex items-center justify-between rounded-[2rem] px-8 py-9 ${tone} ${width}`}
        >
          <span className="display text-4xl">{text}</span>
          <Icon className="h-9 w-9" strokeWidth={1.75} />
        </motion.div>
      ))}
    </div>
  );
}
