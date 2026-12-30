import { useEffect, type RefObject } from "react";
import { DESKTOP, matches, prefersReducedMotion } from "./motion";

/*
 * Things below the first screen rise in when they scroll into view. One observer for the whole page and
 * CSS transitions do the work, so nothing runs while scrolling. Whatever is on screen when the page opens
 * is never hidden, and without JavaScript everything simply stays visible.
 */
let observer: IntersectionObserver | null = null;

function show(el: HTMLElement) {
  el.dataset.reveal = "in";
  // The element's own transitions take over again afterwards.
  setTimeout(() => delete el.dataset.reveal, 3200);
}

function getObserver() {
  observer ??= new IntersectionObserver(
    (entries) => {
      for (const { target, isIntersecting, boundingClientRect } of entries) {
        const el = target as HTMLElement;
        // Below the screen, or in a section the browser hasn't laid out yet (content-visibility: no size).
        if (!isIntersecting && (boundingClientRect.top > 0 || !boundingClientRect.width)) {
          el.dataset.reveal ??= "wait";
          continue;
        }
        if (el.dataset.reveal === "wait") show(el);
        observer!.unobserve(el);
      }
    },
    { rootMargin: matches(DESKTOP) ? "0px 0px -80px" : "0px" }
  );
  return observer;
}

export function useReveal(ref: RefObject<HTMLElement | null>, skip?: string) {
  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion() || (skip && matches(skip))) return;
    const o = getObserver();
    o.observe(el);
    return () => o.unobserve(el);
  }, [ref, skip]);
}
