import HeroMotion from "@/components/motion/HeroMotion";

const tones = {
  mint: "bg-mint",
  white: "bg-white",
  pale: "bg-pale",
  lime: "bg-lime",
};

/**
 * Hero for inner pages. Every page passes its own visual (`aside`) and tone,
 * so each one looks different while the motion language stays the same.
 */
export default function PageHero({
  title,
  lead,
  aside,
  children,
  tone = "mint",
  align = "left",
  reverse = false,
  background,
}: {
  /** Put the visual on the left and the text on the right (large screens). */
  reverse?: boolean;
  title: React.ReactNode;
  lead?: string;
  aside?: React.ReactNode;
  children?: React.ReactNode;
  tone?: keyof typeof tones;
  align?: "left" | "center";
  background?: React.ReactNode;
}) {
  const center = align === "center";

  return (
    <section className={`relative overflow-hidden pb-20 pt-36 md:pb-28 md:pt-44 ${tones[tone]}`}>
      <HeroMotion />
      {background}
      <div
        className={`relative mx-auto grid max-w-7xl items-center gap-14 px-5 md:px-8 ${
          aside && !center ? (reverse ? "lg:grid-cols-[1fr_1.1fr]" : "lg:grid-cols-[1.1fr_1fr]") : ""
        } ${center ? "text-center" : ""}`}
      >
        <div className={center ? "mx-auto max-w-4xl" : reverse ? "lg:order-2" : ""}>
          <h1 className="hero-title hero-hide display text-[13vw] leading-[0.92] sm:text-7xl lg:text-[6.2rem]">
            {title}
          </h1>
          {lead && (
            <p
              className={`hero-fade hero-hide mt-8 max-w-xl text-lg leading-relaxed text-ink/70 md:text-xl ${
                center ? "mx-auto" : ""
              }`}
            >
              {lead}
            </p>
          )}
          {children && <div className={`hero-fade hero-hide mt-10 ${center ? "flex justify-center" : ""}`}>{children}</div>}
        </div>
        {aside && <div className={`hero-card hero-hide ${center ? "mx-auto mt-4 w-full max-w-3xl" : ""}`}>{aside}</div>}
      </div>
    </section>
  );
}
