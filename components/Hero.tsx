import { ArrowDown, ArrowUpRight, BadgeCheck, PlugZap, ShieldCheck } from "lucide-react";
import PartnerBadge from "@/components/PartnerBadge";
import { whatsappLink } from "@/lib/site";
import EnergyField from "@/components/motion/EnergyField";
import HeroMotion from "@/components/motion/HeroMotion";
import Button from "@/components/ui/Button";
import WhatsAppIcon from "@/components/icons/WhatsAppIcon";

const badges = [
  { icon: ShieldCheck, text: "Safety tested" },
  { icon: BadgeCheck, text: "Earthing checked" },
  { icon: PlugZap, text: "Booked at delivery" },
];

export default function Hero() {
  return (
    <section id="top" className="relative flex min-h-[100svh] flex-col overflow-hidden bg-mint">
      <HeroMotion home />
      <div className="hero-field absolute inset-0">
        <div className="hero-field-in h-full w-full">
          <EnergyField />
        </div>
      </div>
      {/* soft light so the headline reads over the field */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_20%_60%,rgba(241,250,236,0.95)_10%,rgba(241,250,236,0.4)_50%,transparent_75%)]" />
      <div className="glow -right-[22rem] -top-[22rem] h-[58rem] w-[58rem] opacity-25" />

      <div className="relative mx-auto flex w-full max-w-7xl flex-1 flex-col justify-end px-5 pb-10 pt-32 lg:pt-[calc(8rem+var(--banner-height,0px))] md:px-8 md:pb-14">
        <h1 className="hero-title hero-hide display max-w-[14ch] text-[15vw] leading-[0.9] sm:text-[11vw] lg:text-[8.6rem]">
          Charge at home from <span className="whitespace-nowrap text-leaf">day one.</span>
        </h1>

        <div className="mt-12 grid items-end gap-10 lg:grid-cols-[1fr_auto]">
          <div className="max-w-xl">
            <p className="hero-hide hero-fade text-lg leading-relaxed text-muted md:text-xl">
              Professional home EV charger installation, booked when you collect your new EV. One booking, one written quote, one accountable team.
            </p>
            <div className="hero-hide hero-fade mt-8 flex flex-wrap items-center gap-3">
              <Button href="/book" size="lg" block icon={<ArrowUpRight className="h-5 w-5" />}>
                Book installation
              </Button>
              <Button href={whatsappLink()} external variant="outline" size="lg" block icon={<WhatsAppIcon className="h-5 w-5" />}>
                WhatsApp us
              </Button>
            </div>
            <div className="hero-hide hero-fade mt-6">
              <PartnerBadge />
            </div>
          </div>

          <div className="hero-hide hero-card w-full rounded-3xl border border-white bg-white/90 p-6 shadow-[0_30px_80px_-20px_rgba(11,26,13,0.18)] max-lg:shadow-lift lg:bg-white/75 lg:backdrop-blur-xl sm:w-[360px]">
            <p className="display text-3xl">Quoted in writing first.</p>
            <p className="mt-2 text-sm text-muted">We survey your home, send you a written quote, and start only when you approve it.</p>
            <ul className="mt-5 space-y-2.5 border-t border-ink/10 pt-5">
              {badges.map(({ icon: Icon, text }) => (
                <li key={text} className="flex items-center gap-3 text-sm font-medium">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-pale text-leaf">
                    <Icon className="h-4 w-4" />
                  </span>
                  {text}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <a
          href="#intro"
          className="hero-hide hero-fade mt-12 hidden items-center gap-3 self-start text-xs font-semibold uppercase tracking-[0.2em] text-muted md:flex"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-full border border-ink/15">
            <ArrowDown className="h-4 w-4 lg:animate-bounce" />
          </span>
          Scroll to explore
        </a>
      </div>
    </section>
  );
}
