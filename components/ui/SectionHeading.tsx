import TextReveal from "@/components/motion/TextReveal";
import Reveal from "./Reveal";

/** Section title (masked line reveal) with optional lead text. */
export default function SectionHeading({
  title,
  text,
  center = false,
  className = "",
}: {
  title: React.ReactNode;
  text?: string;
  center?: boolean;
  className?: string;
}) {
  return (
    <div className={`max-w-3xl ${center ? "mx-auto text-center" : ""} ${className}`}>
      <TextReveal className="display text-4xl leading-[1.02] md:text-6xl">{title}</TextReveal>
      {text && (
        <Reveal delay={0.15} y={20}>
          <p className="mt-6 text-lg leading-relaxed text-muted">{text}</p>
        </Reveal>
      )}
    </div>
  );
}
