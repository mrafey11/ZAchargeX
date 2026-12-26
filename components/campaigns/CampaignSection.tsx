"use client";

import { useEffect, useRef } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight } from "lucide-react";
import { trackCampaign, useCampaigns, type PublicCampaign } from "@/lib/campaigns";
import Button from "@/components/ui/Button";
import Reveal from "@/components/ui/Reveal";
import CampaignImage from "./CampaignImage";

/** Running campaigns on the homepage. Takes no space at all when there are none. */
export default function CampaignSection() {
  const campaigns = useCampaigns("homepage_section");
  const count = campaigns.length;

  // The page got longer: animations further down need their positions again.
  useEffect(() => {
    if (count) ScrollTrigger.refresh();
  }, [count]);

  if (!count) return null;
  return (
    <section aria-label="Offers" className="bg-white px-5 py-16 md:px-8 md:py-24">
      <div className="mx-auto max-w-7xl space-y-5">
        {campaigns.map((c) => (
          <Offer key={c.slug} campaign={c} />
        ))}
      </div>
    </section>
  );
}

function Offer({ campaign: c }: { campaign: PublicCampaign }) {
  const ref = useRef<HTMLDivElement>(null);

  // Counted as a view once a good part of it was on screen.
  useEffect(() => {
    if (!ref.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        trackCampaign(c.slug, "view");
        observer.disconnect();
      },
      { threshold: 0.4 }
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [c.slug]);

  return (
    <Reveal>
      <div ref={ref} className={`grid overflow-hidden rounded-[2rem] bg-lime ${c.imageUrl ? "lg:grid-cols-2" : ""}`}>
        <div className="flex flex-col items-start justify-center p-8 md:p-14">
          <h2 className="display text-balance break-words text-4xl leading-[1] md:text-6xl">{c.title}</h2>
          {c.body && <p className="mt-5 line-clamp-6 max-w-xl whitespace-pre-line break-words text-lg text-ink/75">{c.body}</p>}
          <div className="mt-8" onClickCapture={() => trackCampaign(c.slug, "click")}>
            <Button href={`/c/${c.slug}`} variant="dark" size="lg" icon={<ArrowUpRight className="h-5 w-5" />}>
              {c.buttonText}
            </Button>
          </div>
        </div>
        {c.imageUrl && (
          <div className="aspect-[16/10] lg:aspect-auto lg:min-h-[420px]">
            <CampaignImage src={c.imageUrl} />
          </div>
        )}
      </div>
    </Reveal>
  );
}
