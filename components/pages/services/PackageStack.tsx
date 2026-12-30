import { Cable, Wrench, Zap } from "lucide-react";

const layers = [
  { icon: Zap, text: "Earthing", tone: "bg-lime", width: "w-[78%]" },
  { icon: Cable, text: "Material", tone: "bg-pale", width: "w-[89%]" },
  { icon: Wrench, text: "Labour", tone: "bg-ink text-white", width: "w-full" },
];

/** Each package builds on the one before it. */
export default function PackageStack() {
  return (
    <div className="mx-auto flex w-full max-w-md flex-col items-center gap-3" aria-hidden>
      {layers.map(({ icon: Icon, text, tone, width }, i) => (
        <div
          key={text}
          style={{ animationDelay: `${0.6 - i * 0.2}s` }}
          className={`drop-in on-ready flex items-center justify-between rounded-[2rem] px-8 py-9 ${tone} ${width}`}
        >
          <span className="display text-4xl">{text}</span>
          <Icon className="h-9 w-9" strokeWidth={1.75} />
        </div>
      ))}
    </div>
  );
}
