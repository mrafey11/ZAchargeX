import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { uuid } from "./uuid";

export type PublicCampaign = {
  slug: string;
  title: string;
  body: string;
  buttonText: string;
  placement: "top_banner" | "homepage_section" | "popup";
  imageUrl: string | null;
};

/** Offers never compete with the page itself: they are asked for once the browser has nothing better to do. */
const whenIdle = () =>
  new Promise<void>((done) => {
    const wait = () => ("requestIdleCallback" in window ? requestIdleCallback(() => done(), { timeout: 2000 }) : setTimeout(done, 300));
    if (document.readyState === "complete") wait();
    else window.addEventListener("load", wait, { once: true });
  });

// The banner, homepage section and popup share one request, repeated at most once a minute.
let latest: { at: number; list: Promise<PublicCampaign[]> } | null = null;

function loadActive() {
  if (!latest || Date.now() - latest.at > 60_000) {
    latest = {
      at: Date.now(),
      list: whenIdle()
        .then(() => fetch("/backend/public/campaigns/active", { signal: AbortSignal.timeout(10_000) }))
        .then((r) => (r.ok ? (r.json() as Promise<PublicCampaign[]>) : []))
        .catch(() => []), // the website works the same without campaigns
    };
  }
  return latest.list;
}

/** Campaigns running right now for one spot. Checked again on every page change. */
export function useCampaigns(placement: PublicCampaign["placement"]) {
  const pathname = usePathname();
  const [campaigns, setCampaigns] = useState<PublicCampaign[]>([]);
  useEffect(() => {
    let current = true;
    void loadActive().then((list) => {
      if (current) setCampaigns(list.filter((c) => c.placement === placement));
    });
    return () => {
      current = false;
    };
  }, [pathname, placement]);
  return campaigns;
}

/** A random id so one visitor counts once a day. It holds nothing about the person. */
function visitorId() {
  try {
    const saved = localStorage.getItem("zx-visitor");
    if (saved) return saved;
    const id = uuid();
    localStorage.setItem("zx-visitor", id);
    return id;
  } catch {
    return uuid(); // storage is blocked
  }
}

const counted = new Set<string>();

export function trackCampaign(slug: string, kind: "view" | "click") {
  if (counted.has(`${kind} ${slug}`)) return;
  counted.add(`${kind} ${slug}`);
  void fetch(`/backend/public/campaigns/${slug}/events`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ kind, visitorId: visitorId() }),
    keepalive: true, // still sent when the click leaves the page
  }).catch(() => {});
}

/** Remembers for this browser session that a banner or popup was closed. */
export const wasClosed = (slug: string) => {
  try {
    return sessionStorage.getItem(`zx-closed-${slug}`) === "1";
  } catch {
    return false;
  }
};
export const rememberClosed = (slug: string) => {
  try {
    sessionStorage.setItem(`zx-closed-${slug}`, "1");
  } catch {
    // storage is blocked: it may show again on the next page load
  }
};
