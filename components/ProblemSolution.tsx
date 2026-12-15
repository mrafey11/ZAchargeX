import { Check, X, Zap } from "lucide-react";
import { SITE } from "@/lib/site";
import Marquee from "@/components/motion/Marquee";
import ScrollWords from "@/components/motion/ScrollWords";
import Reveal, { StaggerItem, StaggerList } from "@/components/ui/Reveal";

const ticker = ["Home EV charging", "Booked at delivery", `From ${SITE.price}`, "Islamabad", "Rawalpindi", "Safety tested", "One accountable team"];

const problems = [
  "You find an installer yourself, after the car is already home.",
  "Booking, payment and after-care sit with different people.",
  "Site checks, earthing and testing vary from installer to installer.",
  "The full cost often becomes clear only after work has started.",
];

const solutions = [
  "Charging is arranged when you collect your EV, so it's ready from day one.",
  "One booking, one payment and one accountable team.",
  "Every job follows the same safety standard and is tested before handover.",
  "A fixed service charge, and a written quote for any extra work before it starts.",
];

export default function ProblemSolution() {
  return (
    <>
      {/* Velocity marquee band */}
      <div className="border-y border-ink/10 bg-lime py-5 text-ink">
        <Marquee speed={50}>
          {ticker.map((t) => (
            <span key={t} className="display flex items-center gap-6 px-6 text-2xl md:text-4xl">
              {t}
              <Zap className="h-6 w-6 fill-ink md:h-8 md:w-8" aria-hidden />
            </span>
          ))}
        </Marquee>
      </div>

      <section id="intro" className="bg-white py-28 md:py-40">
        <div className="mx-auto max-w-7xl px-5 md:px-8">
          <ScrollWords className="display max-w-6xl text-3xl leading-[1.12] md:text-6xl">
            Home charging is the first thing every new EV owner has to solve. Today most people solve it alone, after the car is already home. We
            make it part of delivery day.
          </ScrollWords>

          <div className="mt-24 grid gap-5 md:grid-cols-2">
            <Reveal className="rounded-[2rem] border border-ink/10 bg-white p-8 md:p-12">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted">Today</p>
              <p className="display mt-3 text-4xl md:text-5xl">
                Up to <span className="text-red-600">{SITE.marketPrice}</span>
              </p>
              <p className="mt-2 text-sm text-muted">Arranged alone, through third-party installers, after delivery.</p>
              <StaggerList className="mt-10 space-y-5">
                {problems.map((p) => (
                  <StaggerItem key={p} className="flex gap-4 text-ink/75">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-red-50 text-red-600">
                      <X className="h-4 w-4" />
                    </span>
                    {p}
                  </StaggerItem>
                ))}
              </StaggerList>
            </Reveal>

            <Reveal delay={0.12} className="relative overflow-hidden rounded-[2rem] bg-pale p-8 md:p-12">
              <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-lime/50 blur-3xl" />
              <p className="relative text-xs font-semibold uppercase tracking-[0.2em] text-leaf">With ZA ChargeX</p>
              <p className="display relative mt-3 text-4xl md:text-5xl">From {SITE.price}</p>
              <p className="relative mt-2 text-sm text-ink/65">One booking at delivery, one payment, one accountable team.</p>
              <StaggerList className="relative mt-10 space-y-5">
                {solutions.map((s) => (
                  <StaggerItem key={s} className="flex gap-4 text-ink/85">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-lime text-ink">
                      <Check className="h-4 w-4" strokeWidth={3} />
                    </span>
                    {s}
                  </StaggerItem>
                ))}
              </StaggerList>
            </Reveal>
          </div>

          <Reveal>
            <p className="mt-6 text-center text-sm text-muted">
              Our price covers labour and service. Materials and earthing are quoted separately, so the comparison is not like-for-like.
            </p>
          </Reveal>
        </div>
      </section>
    </>
  );
}
