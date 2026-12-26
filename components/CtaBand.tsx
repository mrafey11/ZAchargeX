import { ArrowUpRight } from "lucide-react";
import { whatsappLink } from "@/lib/site";
import Button from "@/components/ui/Button";
import TextReveal from "@/components/motion/TextReveal";
import Reveal from "@/components/ui/Reveal";
import WhatsAppIcon from "@/components/icons/WhatsAppIcon";

/** Closing call to action used at the end of each page. */
export default function CtaBand({
  title = "Ready when your EV is.",
  text = "Book your home charger installation. We'll call you to confirm your site survey, then send you a written quote.",
}: {
  title?: string;
  text?: string;
}) {
  return (
    <section className="relative overflow-hidden bg-pale py-28 md:py-36">
      <div className="dot-grid pointer-events-none absolute inset-0 opacity-60" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_120%,rgba(61,220,42,0.35),transparent_60%)]" />
      <div className="relative mx-auto max-w-7xl px-5 text-center md:px-8">
        <TextReveal className="display mx-auto max-w-5xl text-5xl leading-[0.95] md:text-8xl">{title}</TextReveal>
        <Reveal delay={0.15}>
          <p className="mx-auto mt-6 max-w-xl text-lg text-ink/70">{text}</p>
        </Reveal>
        <Reveal delay={0.25} className="mt-10 flex flex-wrap justify-center gap-3">
          <Button href="/book" size="lg" variant="dark" block icon={<ArrowUpRight className="h-5 w-5" />}>
            Book installation
          </Button>
          <Button href={whatsappLink()} external size="lg" variant="outline" block icon={<WhatsAppIcon className="h-5 w-5" />}>
            WhatsApp us
          </Button>
        </Reveal>
      </div>
    </section>
  );
}
