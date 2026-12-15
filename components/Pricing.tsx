import { ArrowUpRight, Check, Plus } from "lucide-react";
import { SITE } from "@/lib/site";
import { INCLUDED, QUOTED } from "@/lib/content";
import Button from "@/components/ui/Button";
import Reveal, { StaggerItem, StaggerList } from "@/components/ui/Reveal";
import SectionHeading from "@/components/ui/SectionHeading";

/** What the service charge includes vs what is quoted separately. */
export default function Pricing() {
  return (
    <section className="bg-mint py-28 md:py-36">
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <SectionHeading
          title={
            <>
              Included, or quoted <span className="text-leaf">first.</span>
            </>
          }
          text="You know what's included before we arrive. Anything beyond the standard scope is quoted in writing before work starts."
        />

        <div className="mt-16 grid gap-5 lg:grid-cols-[1.25fr_1fr]">
          <Reveal className="relative h-full overflow-hidden rounded-[2rem] bg-white p-8 shadow-[0_30px_80px_-40px_rgba(11,26,13,0.25)] md:p-12">
            <div className="relative flex flex-wrap items-end justify-between gap-6">
              <div>
                <p className="text-sm font-semibold text-leaf">Included in {SITE.price}</p>
                <p className="display mt-2 text-4xl md:text-5xl">Everything to get you charging</p>
              </div>
              <Button href="/book" variant="dark" icon={<ArrowUpRight className="h-4 w-4" />}>
                Book now
              </Button>
            </div>
            <StaggerList className="relative mt-10 space-y-4 border-t border-ink/10 pt-10">
              {INCLUDED.map((item) => (
                <StaggerItem key={item} className="flex items-center gap-4">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-lime text-ink">
                    <Check className="h-4 w-4" strokeWidth={3} />
                  </span>
                  <span className="text-ink/85">{item}</span>
                </StaggerItem>
              ))}
            </StaggerList>
          </Reveal>

          <Reveal delay={0.12} className="h-full rounded-[2rem] border-2 border-dashed border-ink/15 p-8 md:p-12">
            <p className="text-sm font-semibold text-muted">Assessed &amp; quoted separately</p>
            <p className="display mt-2 text-3xl md:text-4xl">Only if your home needs it</p>
            <p className="mt-2 text-sm text-muted">Written quote first. Nothing starts without your OK.</p>
            <StaggerList className="mt-10 space-y-4 border-t border-ink/10 pt-10">
              {QUOTED.map((item) => (
                <StaggerItem key={item} className="flex items-center gap-4">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-ink/20 text-muted">
                    <Plus className="h-4 w-4" />
                  </span>
                  <span className="text-ink/75">{item}</span>
                </StaggerItem>
              ))}
            </StaggerList>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
