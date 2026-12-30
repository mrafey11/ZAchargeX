"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Menu, X } from "lucide-react";
import logo from "@/public/logo.jpeg";
import { NAV_LINKS, SITE, whatsappLink } from "@/lib/site";
import { getLenis } from "@/lib/motion";
import ActivePill from "@/components/motion/ActivePill";
import Button, { RollText } from "@/components/ui/Button";
import WhatsAppIcon from "@/components/icons/WhatsAppIcon";

const MENU_LINKS = [{ href: "/", label: "Home" }, ...NAV_LINKS];

export default function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  // Hide on scroll down, show on scroll up. React only does work when one of the two changes.
  useEffect(() => {
    let last = window.scrollY;
    let timer = 0;
    // Asking for the position during a scroll event makes the browser work out the whole page again,
    // so it is asked for a few times a second, in between.
    const onScroll = () => {
      if (!timer) timer = window.setTimeout(check, 90);
    };
    const check = () => {
      timer = 0;
      const y = window.scrollY;
      if (Math.abs(y - last) < 4) return; // ignore a trembling finger
      setScrolled(y > 24);
      setHidden(y > last && y > 240);
      last = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      clearTimeout(timer);
    };
  }, []);

  // Lock scrolling while the mobile menu is open.
  const wasOpen = useRef(false);
  useEffect(() => {
    if (open) getLenis()?.stop();
    else if (wasOpen.current) {
      getLenis()?.start();
      document.body.style.overflow = "";
    }
    wasOpen.current = open;
    if (!open) return;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const isActive = (href: string) => pathname === href;

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 px-3 pt-3 transition-transform duration-500 ease-out-quint md:px-5 md:pt-4 ${
          hidden && !open ? "-translate-y-[190px]" : "translate-y-[var(--banner-height,0px)]"
        }`}
      >
        <nav
          aria-label="Main"
          className={`mx-auto flex max-w-7xl items-center justify-between rounded-full bg-white py-2 pl-5 pr-2 ring-1 ring-ink/5 transition-shadow duration-500 ${
            scrolled ? "shadow-[0_8px_30px_rgba(11,26,13,0.08)]" : ""
          }`}
        >
          <Link href="/" aria-label={`${SITE.name} home`} className="shrink-0">
            <Image src={logo} alt={SITE.name} priority sizes="160px" className="h-8 w-auto md:h-9" />
          </Link>

          <ul className="hidden items-center gap-1 lg:flex">
            {NAV_LINKS.map((l) => {
              const active = isActive(l.href);
              return (
                <li key={l.href} className="relative">
                  {active && <ActivePill group="nav" className="rounded-full bg-pale" />}
                  <Link
                    href={l.href}
                    aria-current={active ? "page" : undefined}
                    className={`group relative block rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                      active ? "text-ink" : "text-ink/70 hover:text-ink"
                    }`}
                  >
                    <RollText>{l.label}</RollText>
                  </Link>
                </li>
              );
            })}
          </ul>

          <div className="flex items-center gap-2">
            <a
              href={whatsappLink()}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Chat on WhatsApp"
              className="hidden h-11 w-11 items-center justify-center rounded-full border border-ink/10 text-ink transition hover:border-lime hover:bg-lime sm:flex"
            >
              <WhatsAppIcon className="h-[18px] w-[18px]" />
            </a>
            <div className="hidden sm:block">
              <Button href="/book" icon={<ArrowUpRight className="h-4 w-4" />}>
                Book now
              </Button>
            </div>
            <button
              onClick={() => setOpen((o) => !o)}
              className="relative flex h-11 w-11 items-center justify-center rounded-full bg-ink text-white lg:hidden"
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              aria-controls="mobile-menu"
            >
              <Menu className={`absolute h-5 w-5 transition duration-200 ${open ? "rotate-90 opacity-0" : ""}`} />
              <X className={`absolute h-5 w-5 transition duration-200 ${open ? "" : "-rotate-90 opacity-0"}`} />
            </button>
          </div>
        </nav>
      </header>

      {/*
        The panel slides down while its content slides the other way, so the menu is uncovered from the top.
        Only transforms move, which stays smooth on slow phones. It is always there, so it opens at once.
      */}
      <div
        id="mobile-menu"
        inert={!open}
        className={`fixed inset-0 z-40 overflow-hidden transition-[translate,visibility] duration-500 ease-out-quint lg:hidden ${open ? "" : "invisible -translate-y-full"}`}
      >
        <div
          className={`flex h-full flex-col justify-between overflow-y-auto bg-mint px-6 pb-10 pt-[calc(7rem+var(--banner-height,0px))] transition-[translate] duration-500 ease-out-quint ${
            open ? "" : "translate-y-full"
          }`}
        >
          <ul className="space-y-1">
            {MENU_LINKS.map((l, i) => (
              <li key={l.href} className="overflow-hidden">
                <Link
                  href={l.href}
                  onClick={() => setOpen(false)}
                  aria-current={isActive(l.href) ? "page" : undefined}
                  style={{ transitionDelay: open ? `${60 + i * 35}ms` : "0ms" }}
                  className={`display flex items-center gap-4 py-1 text-[2.6rem] leading-tight transition-[translate] duration-500 ease-out-quint ${
                    open ? "" : "translate-y-[110%]"
                  } ${isActive(l.href) ? "text-leaf" : ""}`}
                >
                  {isActive(l.href) && <span className="h-3 w-3 rounded-full bg-lime" />}
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-8 grid grid-cols-2 gap-3">
            <a
              href={whatsappLink()}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 rounded-full border border-ink/15 bg-white py-4 font-semibold"
            >
              <WhatsAppIcon className="h-5 w-5" /> WhatsApp
            </a>
            <Link href="/book" onClick={() => setOpen(false)} className="flex items-center justify-center gap-2 rounded-full bg-lime py-4 font-semibold text-ink">
              Book now <ArrowUpRight className="h-5 w-5" />
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
