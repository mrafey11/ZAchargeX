"use client";

import { useId, useState } from "react";
import { Plus } from "lucide-react";

/** Accessible accordion. On phones an answer opens at once and fades in; on large screens it also slides open. */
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
          <div key={f.q} className="border-b border-ink/10">
            <h3>
              <button
                onClick={() => setOpen(isOpen ? null : f.q)}
                className="group flex w-full items-center justify-between gap-6 py-7 text-left"
                aria-expanded={isOpen}
                aria-controls={`${uid}-a-${i}`}
                id={`${uid}-q-${i}`}
              >
                <span className="text-lg font-semibold transition-colors group-hover:text-leaf md:text-2xl">{f.q}</span>
                <span
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full transition duration-300 ease-out-quint ${isOpen ? "rotate-[135deg] bg-lime" : "bg-mint-2"}`}
                >
                  <Plus className="h-5 w-5" />
                </span>
              </button>
            </h3>
            <div
              id={`${uid}-a-${i}`}
              role="region"
              aria-labelledby={`${uid}-q-${i}`}
              inert={!isOpen}
              className={`grid ease-out-quint lg:transition-[grid-template-rows] lg:duration-500 ${isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
            >
              <div className="overflow-hidden">
                <p className={`max-w-2xl pb-8 text-lg leading-relaxed text-muted transition duration-300 ${isOpen ? "" : "-translate-y-2 opacity-0"}`}>{f.a}</p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
