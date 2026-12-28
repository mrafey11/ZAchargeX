import Image from "next/image";
import { cacheLife } from "next/cache";
import Link from "next/link";
import { ArrowUpRight, Mail, Phone } from "lucide-react";
import logo from "@/public/logo.jpeg";
import { NAV_LINKS, PARTNER, SITE, whatsappLink } from "@/lib/site";
import Marquee from "@/components/motion/Marquee";
import Magnetic from "@/components/motion/Magnetic";
import WhatsAppIcon from "@/components/icons/WhatsAppIcon";

export default function Footer() {
  return (
    <>
      <footer className="overflow-hidden bg-lime pt-20 text-ink">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-x-6 gap-y-12 px-5 md:px-8 lg:grid-cols-[1.4fr_1fr_1fr]">
          <div className="col-span-2 lg:col-span-1">
            <span className="inline-flex rounded-2xl bg-white px-4 py-3 shadow-sm">
              <Image src={logo} alt={SITE.name} sizes="240px" className="h-10 w-auto" />
            </span>
            <p className="mt-5 max-w-sm text-ink/75">Home EV charger installation in Islamabad and Rawalpindi. One booking, one written quote, one accountable team.</p>
            <Link href="/book" className="group mt-8 inline-flex items-center gap-3 rounded-full bg-ink py-3 pl-6 pr-3 font-semibold text-white">
              Book your installation
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-lime text-ink transition-transform duration-500 group-hover:rotate-45">
                <ArrowUpRight className="h-4 w-4" />
              </span>
            </Link>
          </div>

          <nav aria-label="Footer">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-ink/60">Explore</p>
            <ul className="mt-5 space-y-2.5">
              {[{ href: "/", label: "Home" }, ...NAV_LINKS, { href: "/book", label: "Book" }].map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="font-medium transition-opacity hover:opacity-60">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-ink/60">Contact</p>
            <ul className="mt-5 space-y-3">
              <li>
                <a href={SITE.phoneHref} className="inline-flex items-center gap-3 font-medium hover:opacity-60">
                  <Phone className="h-4 w-4" /> {SITE.phone}
                </a>
              </li>
              {SITE.email && (
                <li>
                  <a href={`mailto:${SITE.email}`} className="inline-flex items-center gap-3 font-medium hover:opacity-60">
                    <Mail className="h-4 w-4" /> {SITE.email}
                  </a>
                </li>
              )}
              <li>
                <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-3 font-medium hover:opacity-60">
                  <WhatsAppIcon className="h-4 w-4" /> WhatsApp
                </a>
              </li>
            </ul>
          </div>
        </div>

        <Marquee speed={35} className="mt-20 select-none" reverse>
          <span className="display whitespace-nowrap px-6 pb-[0.12em] text-[22vw] leading-[0.95] md:text-[16vw]" aria-hidden>
            ZA ChargeX —
          </span>
        </Marquee>

        <div className="mx-auto flex max-w-7xl flex-wrap justify-between gap-3 border-t border-ink/15 px-5 py-6 text-sm text-ink/70 md:px-8">
          <p>
            © <CurrentYear /> ZA ChargeX. All rights reserved.
          </p>
          <p>{PARTNER.statement}</p>
          <p>Islamabad · Rawalpindi</p>
        </div>
      </footer>

      {/* Floating WhatsApp button */}
      <div className="fixed bottom-4 right-4 z-40 md:bottom-5 md:right-5">
        <Magnetic strength={0.4}>
          <a
            href={whatsappLink()}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Chat on WhatsApp"

            className="flex h-12 w-12 items-center justify-center rounded-full bg-[#25D366] text-white shadow-xl shadow-ink/20 transition-transform hover:scale-110 md:h-14 md:w-14"
          >
            <WhatsAppIcon className="h-6 w-6 md:h-7 md:w-7" />
          </a>
        </Magnetic>
      </div>
    </>
  );
}

/** The year, cached for a day so the static pages stay static but roll over on 1 January. */
async function CurrentYear() {
  "use cache";
  cacheLife("days");
  return <>{new Date().getFullYear()}</>;
}
