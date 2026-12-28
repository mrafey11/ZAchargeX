"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { ArrowUpRight, CircleHelp, MapPin, Package, ReceiptText, ShieldCheck, type LucideIcon } from "lucide-react";
import { EASE } from "@/lib/motion";
import SectionHeading from "@/components/ui/SectionHeading";

const tiles: { href: string; label: string; big: string; text: string; icon: LucideIcon; tone: string; span: string }[] = [
  { href: "/book", label: "Free to ask", big: "Request a Quote", text: "Tell us about your EV and your home. We survey it and quote in writing.", icon: ReceiptText, tone: "bg-white", span: "md:col-span-3" },
  { href: "/services", label: "Services", big: "3 packages", text: "Labour only, with material, or complete with earthing.", icon: Package, tone: "bg-pale", span: "md:col-span-3" },
  { href: "/safety", label: "Safety", big: "8 steps", text: "The standard every installation follows, signed off by a lead electrician.", icon: ShieldCheck, tone: "bg-pale", span: "md:col-span-2" },
  { href: "/service-area", label: "Service area", big: "Twin cities", text: "Homes across Islamabad and Rawalpindi.", icon: MapPin, tone: "bg-white", span: "md:col-span-2" },
  { href: "/faq", label: "FAQ", big: "Answers", text: "Quotes, timing, coverage and support.", icon: CircleHelp, tone: "bg-lime", span: "md:col-span-2" },
];

/** Links into the inner pages. Each tile fills with ink on hover. */
export default function ExplorePages() {
  return (
    <section className="bg-mint py-28 md:py-36">
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <SectionHeading title="Everything you need to know, one page each." />
        <div className="mt-16 grid gap-4 md:grid-cols-6">
          {tiles.map(({ href, label, big, text, icon: Icon, tone, span }, i) => (
            <motion.div
              key={href}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.9, delay: i * 0.08, ease: EASE }}
              className={span}
            >
              <Link
                href={href}

                className={`group relative flex h-full min-h-[300px] flex-col justify-between gap-10 overflow-hidden rounded-[2rem] p-8 ${tone}`}
              >
                <span className="absolute inset-0 origin-bottom scale-y-0 rounded-[2rem] bg-ink transition-transform duration-700 ease-expo group-hover:scale-y-100" />
                <div className="relative flex items-start justify-between">
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-ink text-lime transition-colors duration-500 group-hover:bg-lime group-hover:text-ink">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="flex h-12 w-12 items-center justify-center rounded-full border border-ink/15 transition-all duration-500 group-hover:rotate-45 group-hover:border-lime group-hover:bg-lime">
                    <ArrowUpRight className="h-5 w-5" />
                  </span>
                </div>
                <div className="relative transition-colors duration-500 group-hover:text-white">
                  <p className="text-sm font-semibold uppercase tracking-[0.18em] text-ink/60 transition-colors duration-500 group-hover:text-lime">{label}</p>
                  <p className="display mt-2 text-5xl md:text-6xl">{big}</p>
                  <p className="mt-3 max-w-sm text-ink/70 transition-colors duration-500 group-hover:text-white/70">{text}</p>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
