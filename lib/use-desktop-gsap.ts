import { useEffect, useEffectEvent } from "react";
import type { Kit } from "./gsap-kit";
import { DESKTOP_MOTION, markReady, matches } from "./motion";

let loading: Promise<Kit> | null = null;
let loaded: Kit | null = null;

function loadKit() {
  loading ??= import("./gsap-kit").then(
    ({ kit }) => {
      loaded = kit;
      // Pinned sections depend on text size.
      void document.fonts.ready.then(() => kit.ScrollTrigger.refresh());
      return kit;
    },
    (error: unknown) => {
      loading = null;
      // Everything that waits for an animation becomes visible instead (globals.css).
      document.documentElement.classList.add("no-gsap");
      markReady();
      throw error;
    }
  );
  return loading;
}

// Large screens need it on every page, so it starts downloading at once.
if (matches(DESKTOP_MOTION)) loadKit().catch(() => {});

/** Call when the page got longer or shorter, so desktop animations further down know their new place. */
export const refreshScroll = () => loaded?.ScrollTrigger.refresh();

/**
 * Runs a GSAP animation on large screens only; phones never download GSAP.
 * `scope` finds the element that selectors look inside. Everything is undone when the component goes away
 * or the screen becomes small. Wrap work that starts later in `ctx.add(...)`, so it is undone too.
 */
export function useDesktopGsap(scope: () => Element | null | undefined, setup: (kit: Kit, ctx: gsap.Context) => void | (() => void), query = DESKTOP_MOTION) {
  const find = useEffectEvent(scope);
  const run = useEffectEvent(setup);
  useEffect(() => {
    const media = window.matchMedia(query);
    let stop = () => {};
    const sync = () => {
      stop();
      stop = () => {};
      if (!media.matches) return;
      let cancelled = false;
      let cleanup: void | (() => void);
      let ctx: gsap.Context | null = null;
      stop = () => {
        cancelled = true;
        cleanup?.();
        ctx?.revert();
      };
      loadKit().then(
        (kit) => {
          const el = find();
          if (cancelled || !el) return;
          ctx = kit.gsap.context(() => {}, el);
          ctx.add((self: gsap.Context) => {
            cleanup = run(kit, self);
          });
        },
        () => {} // shown without animation
      );
    };
    sync();
    media.addEventListener("change", sync);
    return () => {
      media.removeEventListener("change", sync);
      stop();
    };
  }, [query]);
}
