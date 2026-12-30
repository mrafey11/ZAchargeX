import type Lenis from "lenis";

/*
 * Small shared state for the animation system.
 *
 * Phones and tablets get light CSS animations and native scrolling. The heavy libraries (GSAP and Lenis)
 * are only downloaded on large screens: see lib/use-desktop-gsap.ts.
 *
 * "Ready" means the desktop intro has finished (straight away everywhere else). It is also set on <html>
 * as data-ready, for the CSS in globals.css.
 */

/** Must match the media queries in app/globals.css. */
export const DESKTOP = "(min-width: 1024px)";
export const DESKTOP_MOTION = `${DESKTOP} and (prefers-reduced-motion: no-preference)`;

export const matches = (query: string) => typeof window !== "undefined" && window.matchMedia(query).matches;

let ready = false;
const subscribers = new Set<() => void>();

export function markReady() {
  if (ready) return;
  ready = true;
  document.documentElement.dataset.ready = "";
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

let lenis: Lenis | null = null;
export const setLenis = (l: Lenis | null) => {
  lenis = l;
};
export const getLenis = () => lenis;

export const prefersReducedMotion = () => matches("(prefers-reduced-motion: reduce)");

/** Scrolls to a place on the page: Lenis on desktop, the browser's own scrolling on phones. */
export function scrollToY(top: number, duration = 0.8) {
  if (lenis) lenis.scrollTo(top, { duration });
  else window.scrollTo({ top, behavior: prefersReducedMotion() ? "auto" : "smooth" });
}

/** Brings something that just replaced a longer form back into view, below the menu. */
export function scrollToResult(el: HTMLElement | null) {
  if (!el) return;
  const top = el.getBoundingClientRect().top;
  if (top >= 120 && top < window.innerHeight / 2) return;
  scrollToY(window.scrollY + top - 160);
}
