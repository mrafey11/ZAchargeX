import { useSyncExternalStore } from "react";
import type Lenis from "lenis";

/*
 * Small shared state for the animation system.
 * - "ready" fires once the preloader has finished, so the hero intro plays after it.
 * - The Lenis instance is shared so other components can stop/start smooth scrolling.
 */

let ready = false;
const subscribers = new Set<() => void>();

export function markReady() {
  if (ready) return;
  ready = true;
  subscribers.forEach((fn) => fn());
  subscribers.clear();
}

export const isReady = () => ready;

export function onReady(fn: () => void) {
  if (ready) {
    fn();
    return () => {};
  }
  subscribers.add(fn);
  return () => {
    subscribers.delete(fn);
  };
}

/** React hook: false until the preloader has finished (always false during server rendering). */
export function useReady() {
  return useSyncExternalStore(onReady, isReady, () => false);
}

let lenis: Lenis | null = null;
export const setLenis = (l: Lenis | null) => {
  lenis = l;
};
export const getLenis = () => lenis;

/** Brings something that just replaced a longer form back into view, below the menu. */
export function scrollToResult(el: HTMLElement | null) {
  if (!el) return;
  const top = el.getBoundingClientRect().top;
  if (top >= 120 && top < window.innerHeight / 2) return;
  if (lenis) lenis.scrollTo(el, { offset: -160, duration: 0.8 });
  else window.scrollBy({ top: top - 160 });
}

export const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export const hasFinePointer = () =>
  typeof window !== "undefined" && window.matchMedia("(hover: hover) and (pointer: fine)").matches;

export const EASE = [0.22, 1, 0.36, 1] as const;
