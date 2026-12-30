"use client";

import { useLayoutEffect, useRef } from "react";
import { prefersReducedMotion } from "@/lib/motion";

// Where the pill of each group was, only while React moves it from one item to the next.
const leaving = new Map<string, DOMRect>();

/** The highlight behind the chosen item of a group. Render it inside that item: it slides over from the last one. */
export default function ActivePill({ group, className }: { group: string; className: string }) {
  const ref = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const el = ref.current!;
    const from = leaving.get(group);
    leaving.delete(group);
    if (from?.width && !prefersReducedMotion()) {
      const to = el.getBoundingClientRect();
      if (to.width)
        el.animate([{ transformOrigin: "0 0", transform: `translate(${from.x - to.x}px, ${from.y - to.y}px) scaleX(${from.width / to.width})` }, { transformOrigin: "0 0", transform: "none" }], {
          duration: 350,
          easing: "cubic-bezier(0.22, 1, 0.36, 1)",
        });
    }
    return () => {
      leaving.set(group, el.getBoundingClientRect());
      queueMicrotask(() => leaving.delete(group));
    };
  }, [group]);

  return <span ref={ref} className={`absolute inset-0 ${className}`} />;
}
