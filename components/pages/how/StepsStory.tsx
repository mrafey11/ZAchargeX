import { Check } from "lucide-react";
import { STEPS } from "@/lib/content";
import { STEP_ICONS } from "@/lib/icons";
import { StaggerList } from "@/components/ui/Reveal";
import StoryPanel from "./StoryPanel";

/** The five steps in detail. On large screens a panel beside them follows the step being read. */
export default function StepsStory() {
  return (
    <section className="bg-white py-12 md:py-36">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 md:px-8 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
        <StoryPanel />

        <ol className="story-list">
          {STEPS.map((s, i) => {
            const StepIcon = STEP_ICONS[i];
            return (
              <li key={s.title} className="story-step flex flex-col justify-center border-b border-ink/10 py-12 last:border-0 lg:min-h-[70vh] lg:py-16">
                <StaggerList as="div">
                  <div className="flex items-center gap-4">
                    <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-pale text-leaf lg:hidden">
                      <StepIcon className="h-6 w-6" />
                    </span>
                    <span className="font-mono text-sm text-muted">Step {String(i + 1).padStart(2, "0")}</span>
                  </div>
                  <h2 className="display mt-4 text-5xl md:text-6xl">{s.title}</h2>
                  <p className="mt-5 max-w-lg text-xl leading-relaxed text-ink/70">{s.text}</p>
                  <ul className="mt-8 space-y-3">
                    {s.details.map((d) => (
                      <li key={d} className="flex items-center gap-3">
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-lime">
                          <Check className="h-3.5 w-3.5" strokeWidth={3} />
                        </span>
                        {d}
                      </li>
                    ))}
                  </ul>
                </StaggerList>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
