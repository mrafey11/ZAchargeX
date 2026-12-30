"use client";

import { useRef } from "react";
import { useDesktopGsap } from "@/lib/use-desktop-gsap";

/** A statement whose words light up one by one as you scroll through it (large screens; plain text on phones). */
export default function ScrollWords({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null);

  useDesktopGsap(
    () => ref.current,
    ({ gsap, SplitText }) => {
      const split = SplitText.create(ref.current, {
        type: "words",
        autoSplit: true,
        onSplit: (self) =>
          gsap.fromTo(
            self.words,
            { opacity: 0.14 },
            { opacity: 1, ease: "none", stagger: 0.1, scrollTrigger: { trigger: ref.current, start: "top 80%", end: "bottom 50%", scrub: true } }
          ),
      });
      return () => split.revert();
    }
  );

  return (
    <p ref={ref} className={className}>
      {children}
    </p>
  );
}
