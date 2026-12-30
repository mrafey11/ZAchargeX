"use client";

import { useRef } from "react";
import { useReveal } from "@/lib/use-reveal";

type Props = {
  children: React.ReactNode;
  as?: "div" | "li";
  delay?: number;
  x?: number;
  y?: number;
  className?: string;
};

/** Fades and slides its content in when it scrolls into view. Content on the first screen is never hidden. */
export default function Reveal({ children, as: Tag = "div", delay = 0, x = 0, y = 40, className = "" }: Props) {
  const ref = useRef<HTMLElement>(null);
  useReveal(ref);
  return (
    <Tag
      ref={ref as React.RefObject<never>}
      className={`reveal ${className}`}
      style={{ "--reveal-delay": `${delay}s`, "--reveal-from": `translate(${x}px, ${y}px)` } as React.CSSProperties}
    >
      {children}
    </Tag>
  );
}

/** A list whose items come in one after another. */
export function StaggerList({ children, as: Tag = "ul", className = "" }: { children: React.ReactNode; as?: "ul" | "div"; className?: string }) {
  const ref = useRef<HTMLElement>(null);
  useReveal(ref);
  return (
    <Tag ref={ref as React.RefObject<never>} className={`stagger ${className}`}>
      {children}
    </Tag>
  );
}

export const StaggerItem = ({ children, className }: { children: React.ReactNode; className?: string }) => <li className={className}>{children}</li>;
