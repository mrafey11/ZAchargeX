"use client";

import { useId, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Plus } from "lucide-react";
import { EASE } from "@/lib/motion";

/** Accessible accordion with spring-y Framer Motion open/close. */
export default function FaqAccordion({
  items,
  defaultOpen = 0,
}: {
  items: { q: string; a: string }[];
  defaultOpen?: number | null;
}) {
  // Track the open item by its question, not its position, so filtering the list
  // (FAQ search) never opens a different answer.
  const [open, setOpen] = useState<string | null>(defaultOpen === null ? null : (items[defaultOpen]?.q ?? null));
  const uid = useId();

  return (
    <div className="border-t border-ink/10">
      {items.map((f, i) => {
        const isOpen = open === f.q;
        return (
          <motion.div layout="position" key={f.q} className="border-b border-ink/10">
            <h3>
              <button
                onClick={() => setOpen(isOpen ? null : f.q)}
                className="group flex w-full items-center justify-between gap-6 py-7 text-left"
                aria-expanded={isOpen}
                aria-controls={`${uid}-a-${i}`}
                id={`${uid}-q-${i}`}
              >
                <span className="text-lg font-semibold transition-colors group-hover:text-leaf md:text-2xl">{f.q}</span>
                <motion.span
                  animate={{ rotate: isOpen ? 135 : 0, backgroundColor: isOpen ? "#3ddc2a" : "#e2f7d8" }}
                  transition={{ duration: 0.5, ease: EASE }}
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full"
                >
                  <Plus className="h-5 w-5" />
                </motion.span>
              </button>
            </h3>
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  id={`${uid}-a-${i}`}
                  role="region"
                  aria-labelledby={`${uid}-q-${i}`}
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.5, ease: EASE }}
                  className="overflow-hidden"
                >
                  <p className="max-w-2xl pb-8 text-lg leading-relaxed text-muted">{f.a}</p>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        );
      })}
    </div>
  );
}
