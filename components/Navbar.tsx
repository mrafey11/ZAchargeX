"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence, useMotionValueEvent, useScroll } from "motion/react";
import { ArrowUpRight, Menu, X } from "lucide-react";
import logo from "@/public/logo.jpeg";
import { NAV_LINKS, SITE, whatsappLink } from "@/lib/site";
import { EASE, getLenis } from "@/lib/motion";
import Button, { RollText } from "@/components/ui/Button";
import WhatsAppIcon from "@/components/icons/WhatsAppIcon";

export default function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { scrollY } = useScroll();

  // Hide on scroll down, show on scroll up.
  useMotionValueEvent(scrollY, "change", (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    setScrolled(y > 24);
    setHidden(y > prev && y > 240 && !open);
  });

  // Lock scrolling while the mobile menu is open.
  const wasOpen = useRef(false);
  useEffect(() => {
    if (open) getLenis()?.stop();
    else if (wasOpen.current) getLenis()?.start();
    wasOpen.current = open;
    document.body.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const isActive = (href: string) => pathname === href;

  return (
    <>
      <motion.header
        initial={{ y: -100 }}
        animate={{ y: hidden ? -190 : 0 }}
        transition={{ duration: 0.6, ease: EASE }}
        className="fixed inset-x-0 top-[var(--banner-height,0px)] z-50 px-3 pt-3 transition-[top] duration-500 md:px-5 md:pt-4"
      >
        <nav
          aria-label="Main"
          className={`mx-auto flex max-w-7xl items-center justify-between rounded-full py-2 pl-5 pr-2 transition-all duration-500 ${
            scrolled ? "bg-white shadow-[0_8px_30px_rgba(11,26,13,0.08)] ring-1 ring-ink/5" : "bg-white ring-1 ring-ink/5"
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
                  {active && (
                    <motion.span
                      layoutId="nav-active"
                      transition={{ type: "spring", stiffness: 380, damping: 32 }}
                      className="absolute inset-0 rounded-full bg-pale"
                    />
                  )}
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
              className="flex h-11 w-11 items-center justify-center rounded-full bg-ink text-white lg:hidden"
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              aria-controls="mobile-menu"
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={open ? "x" : "menu"}
                  initial={{ rotate: -90, opacity: 0 }}
                  animate={{ rotate: 0, opacity: 1 }}
                  exit={{ rotate: 90, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
                </motion.span>
              </AnimatePresence>
            </button>
          </div>
        </nav>
      </motion.header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            initial={{ clipPath: "inset(0% 0% 100% 0%)" }}
            animate={{ clipPath: "inset(0% 0% 0% 0%)" }}
            exit={{ clipPath: "inset(0% 0% 100% 0%)" }}
            transition={{ duration: 0.7, ease: EASE }}
            className="fixed inset-0 z-40 flex flex-col justify-between bg-mint px-6 pb-10 pt-[calc(7rem+var(--banner-height,0px))] lg:hidden"
          >
            <ul className="space-y-1">
              {[{ href: "/", label: "Home" }, ...NAV_LINKS].map((l, i) => (
                <li key={l.href} className="overflow-hidden">
                  <motion.div
                    initial={{ y: "110%" }}
                    animate={{ y: 0 }}
                    exit={{ y: "110%" }}
                    transition={{ duration: 0.7, delay: 0.15 + i * 0.06, ease: EASE }}
                  >
                    <Link
                      href={l.href}
                      onClick={() => setOpen(false)}
                      aria-current={isActive(l.href) ? "page" : undefined}
                      className={`display flex items-center gap-4 py-1 text-[2.6rem] leading-tight ${isActive(l.href) ? "text-leaf" : ""}`}
                    >
                      {isActive(l.href) && <span className="h-3 w-3 rounded-full bg-lime" />}
                      {l.label}
                    </Link>
                  </motion.div>
                </li>
              ))}
            </ul>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ delay: 0.5, duration: 0.5 }}
              className="grid grid-cols-2 gap-3"
            >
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
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
