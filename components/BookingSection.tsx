import { ArrowRight, Phone } from "lucide-react";
import { SITE, whatsappLink } from "@/lib/site";
import type { Options } from "@/lib/booking";
import BookingForm from "@/components/BookingForm";
import Reveal from "@/components/ui/Reveal";
import TextReveal from "@/components/motion/TextReveal";
import WhatsAppIcon from "@/components/icons/WhatsAppIcon";

/** The booking page's first section: heading, contact cards and the form. Only the form itself needs JavaScript. */
export default function BookingSection({ options }: { options: Options }) {
  return (
    <section id="book" className="relative overflow-hidden bg-pale pb-28 pt-36 md:pb-36 md:pt-44">
      <div className="dot-grid pointer-events-none absolute inset-0 opacity-60" />
      <div className="glow -bottom-40 -left-80 h-[50rem] w-[50rem] opacity-40" />

      <div className="relative mx-auto grid max-w-7xl gap-14 px-5 md:px-8 lg:grid-cols-[1fr_1.1fr]">
        <div>
          <TextReveal as="h1" className="display text-5xl leading-[0.98] md:text-7xl">
            Get your charger ready before you drive home.
          </TextReveal>
          <Reveal delay={0.15}>
            <p className="mt-6 max-w-md text-lg text-ink/70">
              Tell us about your delivery and we&apos;ll schedule your site survey. You get a written quote before any work starts.
            </p>
          </Reveal>
          <Reveal delay={0.25} className="mt-10 space-y-3">
            <ContactCard href={SITE.phoneHref} icon={<Phone className="h-5 w-5" />} label="Call us" value={SITE.phone} />
            <ContactCard
              href={whatsappLink()}
              external
              icon={<WhatsAppIcon className="h-5 w-5" />}
              label="WhatsApp"
              value="Chat with our team"
              iconClass="bg-[#25D366] text-white"
            />
          </Reveal>
        </div>

        <Reveal delay={0.1}>
          <div className="rounded-[2rem] bg-white p-6 shadow-[0_40px_100px_-40px_rgba(11,26,13,0.35)] max-lg:shadow-lift md:p-10">
            <BookingForm options={options} />
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function ContactCard({
  href,
  icon,
  label,
  value,
  external,
  iconClass = "bg-lime text-ink",
}: {
  href: string;
  icon: React.ReactNode;
  label: string;
  value: string;
  external?: boolean;
  iconClass?: string;
}) {
  return (
    <a
      href={href}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className="group flex max-w-md items-center gap-4 rounded-3xl bg-white/80 p-4 pr-6 transition hover:bg-white"
    >
      <span className={`flex h-12 w-12 items-center justify-center rounded-2xl ${iconClass}`}>{icon}</span>
      <div className="flex-1">
        <p className="text-sm text-muted">{label}</p>
        <p className="font-semibold">{value}</p>
      </div>
      <ArrowRight className="h-5 w-5 -translate-x-2 opacity-0 transition duration-500 group-hover:translate-x-0 group-hover:opacity-100" />
    </a>
  );
}
