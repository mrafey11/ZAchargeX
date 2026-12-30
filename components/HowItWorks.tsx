import { ArrowUpRight } from "lucide-react";
import SectionHeading from "@/components/ui/SectionHeading";
import Button from "@/components/ui/Button";
import Reveal from "@/components/ui/Reveal";
import HowItWorksMotion from "@/components/motion/HowItWorksMotion";
import { STEPS } from "@/lib/content";
import { STEP_ICONS } from "@/lib/icons";

const steps = STEPS.map((s, i) => ({ ...s, icon: STEP_ICONS[i] }));

export default function HowItWorks() {
  return (
    <section id="how" className="relative overflow-clip bg-mint py-28 lg:flex lg:h-screen lg:flex-col lg:justify-center lg:py-0">
      <HowItWorksMotion />
      <div className="mx-auto w-full max-w-7xl px-5 md:px-8">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionHeading
            title={
              <>
                Five steps from showroom to <span className="text-leaf">plugged in.</span>
              </>
            }
          />
          <Button href="/how-it-works" variant="outline" icon={<ArrowUpRight className="h-4 w-4" />}>
            See the full process
          </Button>
        </div>
        <div className="mt-10 hidden h-[3px] w-full overflow-hidden rounded-full bg-ink/10 lg:block">
          <div className="hiw-progress h-full origin-left scale-x-0 bg-lime" />
        </div>
      </div>

      {/* Desktop horizontal track */}
      <div className="hiw-track mt-12 hidden w-max gap-6 pl-[max(2rem,calc((100vw-80rem)/2+2rem))] pr-[10vw] lg:flex">
        {steps.map(({ icon: Icon, title, text }, i) => (
          <article
            key={title}
            className="hiw-card group relative flex h-[400px] w-[420px] shrink-0 flex-col justify-between overflow-hidden rounded-[2rem] border border-ink/5 bg-white p-9 shadow-[0_20px_60px_-30px_rgba(11,26,13,0.25)] max-lg:shadow-lift transition-colors duration-500 hover:bg-pale"
          >
            <div className="flex items-start justify-between">
              <span className="hiw-icon flex h-16 w-16 items-center justify-center rounded-2xl bg-lime text-ink">
                <Icon className="h-7 w-7" strokeWidth={1.75} />
              </span>
              <span className="hiw-num display text-outline text-[9rem] leading-none">0{i + 1}</span>
            </div>
            <div>
              <h3 className="display text-3xl">{title}</h3>
              {/* fixed height for 3 lines so every title sits on the same baseline */}
              <p className="mt-3 h-[4.9rem] leading-relaxed text-muted">{text}</p>
            </div>
          </article>
        ))}
      </div>

      {/* Mobile vertical timeline */}
      <div className="relative mx-auto mt-14 max-w-7xl px-5 md:px-8 lg:hidden">
        <div className="rail-track absolute bottom-0 left-[2.6rem] top-0 w-0.5 bg-ink/10 md:left-[3.6rem]">
          <div className="rail-fill h-full w-full origin-top bg-lime" />
        </div>
        <ol className="space-y-5">
          {steps.map(({ icon: Icon, title, text }) => (
            <Reveal as="li" key={title} x={40} y={0} className="relative flex gap-5">
              <span className="relative z-10 flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-lime text-ink ring-4 ring-mint">
                <Icon className="h-5 w-5" />
              </span>
              <div className="flex-1 rounded-3xl bg-white p-6">
                <h3 className="display text-2xl">{title}</h3>
                <p className="mt-2 text-muted">{text}</p>
              </div>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}
