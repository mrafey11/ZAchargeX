"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight, Megaphone, X } from "lucide-react";
import { rememberClosed, trackCampaign, useCampaigns, wasClosed } from "@/lib/campaigns";

/** A slim strip above the menu. The menu moves down by its height (--banner-height). */
export default function CampaignBanner() {
  const pathname = usePathname();
  const campaigns = useCampaigns("top_banner");
  const [closed, setClosed] = useState<string[]>([]);
  const campaign = campaigns.find((c) => pathname !== `/c/${c.slug}` && !closed.includes(c.slug) && !wasClosed(c.slug));
  const strip = useRef<HTMLDivElement>(null);
  const slug = campaign?.slug;

  useEffect(() => {
    if (!slug || !strip.current) return;
    trackCampaign(slug, "view");
    const root = document.documentElement;
    const observer = new ResizeObserver(([entry]) => {
      root.style.setProperty("--banner-height", `${entry.borderBoxSize[0].blockSize}px`);
      ScrollTrigger.refresh(); // the hero makes room for it, so positions below change
    });
    observer.observe(strip.current);
    return () => {
      observer.disconnect();
      root.style.removeProperty("--banner-height");
    };
  }, [slug]);

  if (!campaign) return null;
  return (
    <div ref={strip} role="region" aria-label="Offer" className="fixed inset-x-0 top-0 z-[51] bg-ink text-white">
      <div className="mx-auto flex max-w-7xl items-center gap-3 py-1.5 pl-5 pr-2 md:px-8">
        <Megaphone className="hidden h-4 w-4 shrink-0 text-lime sm:block" />
        <Link href={`/c/${campaign.slug}`} onClick={() => trackCampaign(campaign.slug, "click")} className="group flex min-w-0 flex-1 items-center gap-x-4 text-sm font-medium sm:justify-center">
          <span className="line-clamp-2">{campaign.title}</span>
          <span className="inline-flex shrink-0 items-center gap-1.5 font-semibold text-lime">
            {campaign.buttonText}
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </span>
        </Link>
        <button
          type="button"
          onClick={() => {
            rememberClosed(campaign.slug);
            setClosed((c) => [...c, campaign.slug]);
          }}
          aria-label="Close this offer"
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-white/70 hover:bg-white/10 hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
