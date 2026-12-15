import { Check } from "lucide-react";
import { SITE } from "@/lib/site";
import Counter from "@/components/motion/Counter";

/** Pricing hero: oversized counting price with the market comparison. */
export default function PriceVisual() {
  return (
    <div className="relative mx-auto max-w-3xl">
      <div className="relative overflow-hidden rounded-[2.5rem] bg-mint px-6 py-12 ring-1 ring-ink/5 md:px-16 md:py-16">
        <p className="relative text-sm font-semibold text-leaf">Fixed service charge</p>
        <p className="display relative mt-2 whitespace-nowrap text-[17vw] leading-none sm:text-8xl md:text-[9rem]">
          <Counter to={SITE.priceValue} prefix="Rs. " duration={2} />
        </p>
        <div className="relative mt-6 flex flex-wrap items-center justify-center gap-3 text-sm">
          <span className="rounded-full bg-white px-4 py-2 text-muted">
            Market: up to <span className="line-through">{SITE.marketPrice}</span>
          </span>
          {["Paid once at booking", "Written quote for extras"].map((t) => (
            <span key={t} className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 font-medium">
              <Check className="h-4 w-4 text-leaf" strokeWidth={3} /> {t}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
