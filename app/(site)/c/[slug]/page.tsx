import type { Metadata } from "next";
import { Suspense } from "react";
import { ArrowUpRight, CalendarX } from "lucide-react";
import type { PublicCampaign } from "@/lib/campaigns";
import { pageMetadata } from "@/lib/site";
import CampaignImage from "@/components/campaigns/CampaignImage";
import EnquiryForm from "@/components/campaigns/EnquiryForm";
import TextReveal from "@/components/motion/TextReveal";
import Button from "@/components/ui/Button";
import Reveal from "@/components/ui/Reveal";

/** Asked on every visit, so a campaign page opens and closes exactly on time. Null when it isn't running. */
async function getCampaign(slug: string): Promise<PublicCampaign | null> {
  const api = (process.env.BACKEND_URL ?? "http://localhost:4000").replace(/\/+$/, "");
  const res = await fetch(`${api}/public/campaigns/${encodeURIComponent(slug)}`, { cache: "no-store" });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`The campaign could not be loaded (${res.status})`);
  return res.json();
}

export async function generateMetadata({ params }: PageProps<"/c/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const campaign = await getCampaign(slug).catch(() => null);
  if (!campaign) return { title: "Offer", robots: { index: false } };
  const description = campaign.body.replace(/\s+/g, " ").slice(0, 160) || "Home EV charger installation in Islamabad and Rawalpindi.";
  const base = pageMetadata({ path: `/c/${slug}`, title: campaign.title, description });
  return campaign.imageUrl ? { ...base, openGraph: { ...base.openGraph, images: [campaign.imageUrl] }, twitter: { ...base.twitter, images: [campaign.imageUrl] } } : base;
}

export default function CampaignPage({ params }: PageProps<"/c/[slug]">) {
  return (
    <main className="relative min-h-[100svh] overflow-hidden bg-mint">
      <div className="pointer-events-none absolute -right-40 -top-40 h-[520px] w-[520px] rounded-full bg-lime/35 blur-[140px]" />
      <div className="relative mx-auto max-w-7xl px-5 pb-24 pt-36 md:px-8 md:pb-32 md:pt-44">
        <Suspense fallback={<Loading />}>
          {params.then(({ slug }) => (
            <Content slug={slug} />
          ))}
        </Suspense>
      </div>
    </main>
  );
}

async function Content({ slug }: { slug: string }) {
  const campaign = await getCampaign(slug);
  if (!campaign) {
    return (
      <div className="mx-auto max-w-xl py-10 text-center">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-lime">
          <CalendarX className="h-7 w-7" />
        </span>
        <h1 className="display mt-8 text-5xl md:text-6xl">This offer isn&apos;t running.</h1>
        <p className="mt-4 text-lg text-muted">It may have ended, or the link may be wrong. You can still book your installation or ask us for a quote.</p>
        <div className="mt-9 flex justify-center">
          <Button href="/book" size="lg" icon={<ArrowUpRight className="h-5 w-5" />}>
            Request a Quote
          </Button>
        </div>
      </div>
    );
  }
  return (
    <div className="grid items-start gap-12 lg:grid-cols-[1.15fr_1fr] lg:gap-16">
      <div className="min-w-0">
        <TextReveal as="h1" className="display text-balance break-words text-5xl leading-[0.98] md:text-7xl">
          {campaign.title}
        </TextReveal>
        {campaign.imageUrl && (
          <Reveal delay={0.1} className="mt-10 aspect-[16/10] overflow-hidden rounded-[2rem] bg-pale">
            <CampaignImage src={campaign.imageUrl} />
          </Reveal>
        )}
        {campaign.body && (
          <Reveal delay={0.15}>
            <p className="mt-8 max-w-xl whitespace-pre-line break-words text-lg leading-relaxed text-ink/75 md:text-xl">{campaign.body}</p>
          </Reveal>
        )}
      </div>
      <Reveal delay={0.1} className="rounded-[2rem] bg-white p-6 shadow-[0_40px_100px_-40px_rgba(11,26,13,0.35)] md:p-10 lg:sticky lg:top-28">
        <EnquiryForm key={slug} slug={slug} title={campaign.title} />
      </Reveal>
    </div>
  );
}

const Loading = () => (
  <div role="status" aria-label="Loading" className="grid animate-pulse gap-12 lg:grid-cols-[1.15fr_1fr] lg:gap-16">
    <div>
      <div className="h-16 rounded-2xl bg-ink/8" />
      <div className="mt-4 h-16 w-2/3 rounded-2xl bg-ink/8" />
      <div className="mt-10 aspect-[16/10] rounded-[2rem] bg-ink/8" />
    </div>
    <div className="h-[560px] rounded-[2rem] bg-white" />
  </div>
);
