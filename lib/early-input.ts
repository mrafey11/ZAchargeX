import { useEffect, useEffectEvent, useSyncExternalStore } from "react";

/*
 * On a slow phone a form is on screen a moment before its code runs, and people start using it.
 */

/** False until the page's code is running. Keep the send button off before that, or the browser would send the form by itself. */
export const useLoaded = () =>
  useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );

/** Picks up what was typed before the code ran. `prefix` is what the fields' ids start with. */
export function useEarlyInput<K extends string>(prefix: string, names: K[], update: (name: K, value: string) => void) {
  const pickUp = useEffectEvent(() => {
    for (const name of names) {
      const el = document.getElementById(prefix + name);
      if ((el instanceof HTMLInputElement || el instanceof HTMLSelectElement || el instanceof HTMLTextAreaElement) && el.value) update(name, el.value);
    }
  });
  useEffect(() => pickUp(), []);
}
