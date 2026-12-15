"use client";

import { motion } from "motion/react";
import { Check, Minus } from "lucide-react";
import { SITE } from "@/lib/site";
import { EASE } from "@/lib/motion";
import SectionHeading from "@/components/ui/SectionHeading";

const rows = [
  { label: "When charging is arranged", us: "At vehicle delivery", them: "After the car is home" },
  { label: "Service charge", us: `${SITE.price}, fixed`, them: `Up to ${SITE.marketPrice}` },
  { label: "Extra work", us: "Quoted in writing first", them: "Cost often clear only after work starts" },
  { label: "Safety checks and testing", us: "Same 8-step standard every job", them: "Varies by installer" },
  { label: "Booking, payment, after-care", us: "One accountable team", them: "Different people" },
];

export default function Comparison() {
  return (
    <section className="bg-white py-28 md:py-36">
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <SectionHeading title="ZA ChargeX vs arranging it alone." />

        <div className="mt-14 overflow-hidden rounded-[2rem] border border-ink/10">
          <div className="grid grid-cols-[1fr_1fr] bg-mint text-sm font-semibold md:grid-cols-[1.1fr_1fr_1fr]">
            <div className="hidden p-6 md:block" />
            <div className="bg-lime p-6">ZA ChargeX</div>
            <div className="p-6 text-muted">Arranged alone</div>
          </div>
          {rows.map((r, i) => (
            <motion.div
              key={r.label}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.6, delay: i * 0.06, ease: EASE }}
              className="grid grid-cols-[1fr_1fr] border-t border-ink/10 md:grid-cols-[1.1fr_1fr_1fr]"
            >
              <div className="col-span-2 px-6 pt-6 font-semibold md:col-span-1 md:p-6">{r.label}</div>
              <div className="flex items-start gap-3 bg-pale/50 p-6">
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-lime">
                  <Check className="h-3.5 w-3.5" strokeWidth={3} />
                </span>
                <span className="font-medium">{r.us}</span>
              </div>
              <div className="flex items-start gap-3 p-6 text-muted">
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-ink/5">
                  <Minus className="h-3.5 w-3.5" />
                </span>
                {r.them}
              </div>
            </motion.div>
          ))}
        </div>
        <p className="mt-5 text-sm text-muted">
          Our price covers labour and service. Materials and earthing are quoted separately, so the price comparison is not like-for-like.
        </p>
      </div>
    </section>
  );
}
