"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Phone, Search, SearchX, X } from "lucide-react";
import { FAQS, type FaqCategory } from "@/lib/content";
import { SITE, whatsappLink } from "@/lib/site";
import { EASE } from "@/lib/motion";
import PageHero from "@/components/ui/PageHero";
import FaqAccordion from "@/components/ui/FaqAccordion";
import WhatsAppIcon from "@/components/icons/WhatsAppIcon";

const CATS: ("All" | FaqCategory)[] = ["All", "Pricing", "Booking", "Coverage", "Support"];

/** FAQ page: lime hero with live search, category chips and a filtered accordion. */
export default function FaqExplorer() {
  const [query, setQuery] = useState("");
  const [cat, setCat] = useState<(typeof CATS)[number]>("All");

  const items = useMemo(() => {
    const q = query.trim().toLowerCase();
    return FAQS.filter((f) => (cat === "All" || f.cat === cat) && (!q || `${f.q} ${f.a}`.toLowerCase().includes(q)));
  }, [query, cat]);

  return (
    <>
      <PageHero
        tone="lime"
        align="center"
        title="Questions, answered."
        lead="Costs, timing, coverage and support. Search below, or just ask us on WhatsApp."
        background={<div className="dot-grid pointer-events-none absolute inset-0 opacity-40" />}
      >
        <label className="relative block w-full max-w-xl">
          <span className="sr-only">Search questions</span>
          <Search className="pointer-events-none absolute left-6 top-1/2 h-5 w-5 -translate-y-1/2 text-muted" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search, e.g. earthing, payment, Rawalpindi"
            className="w-full rounded-full bg-white py-5 pl-14 pr-14 text-lg shadow-[0_20px_50px_-20px_rgba(11,26,13,0.35)] outline-none ring-ink/10 transition placeholder:text-ink/40 focus:ring-4 [&::-webkit-search-cancel-button]:hidden"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search"
              className="absolute right-4 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-mint"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </label>
      </PageHero>

      <section className="bg-white py-20 md:py-28">
        <div className="mx-auto max-w-4xl px-5 md:px-8">
          <div role="group" aria-label="Filter by topic" className="flex flex-wrap gap-2">
            {CATS.map((c) => {
              const active = c === cat;
              const count = c === "All" ? FAQS.length : FAQS.filter((f) => f.cat === c).length;
              return (
                <button
                  key={c}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setCat(c)}
                  className={`relative rounded-full px-5 py-2.5 text-sm font-semibold transition-colors ${active ? "text-ink" : "text-ink/60 hover:text-ink"}`}
                >
                  {active && (
                    <motion.span layoutId="faq-cat" transition={{ type: "spring", stiffness: 400, damping: 32 }} className="absolute inset-0 rounded-full bg-lime" />
                  )}
                  {!active && <span className="absolute inset-0 rounded-full border border-ink/10" />}
                  <span className="relative">
                    {c} <span className="font-mono text-xs opacity-60">{count}</span>
                  </span>
                </button>
              );
            })}
          </div>

          <p className="sr-only" role="status">
            {items.length === 1 ? "1 question" : `${items.length} questions`} shown
          </p>
          <div className="mt-10">
            <AnimatePresence mode="wait">
              {items.length ? (
                <motion.div
                  key={cat}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.35, ease: EASE }}
                >
                  <FaqAccordion items={items} defaultOpen={query ? 0 : null} />
                </motion.div>
              ) : (
                <motion.div
                  key="empty"
                  initial={{ opacity: 0, scale: 0.97 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  className="rounded-[2rem] bg-mint p-12 text-center"
                >
                  <SearchX className="mx-auto h-10 w-10 text-leaf" />
                  <p className="display mt-5 text-3xl">No answer for that yet.</p>
                  <p className="mt-2 text-muted">Ask us directly and we&apos;ll reply on WhatsApp.</p>
                  <a
                    href={whatsappLink(`Hi ZA ChargeX, I have a question: ${query}`)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#25D366] px-6 py-3 font-semibold text-white"
                  >
                    <WhatsAppIcon className="h-5 w-5" /> Ask on WhatsApp
                  </a>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="mt-16 grid gap-3 sm:grid-cols-2">
            <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className="group flex items-center gap-4 rounded-[2rem] bg-pale p-6 transition-colors hover:bg-lime">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#25D366] text-white">
                <WhatsAppIcon className="h-5 w-5" />
              </span>
              <span>
                <span className="block text-sm text-ink/60">Still have a question?</span>
                <span className="font-semibold">Chat on WhatsApp</span>
              </span>
            </a>
            <a href={SITE.phoneHref} className="group flex items-center gap-4 rounded-[2rem] bg-mint p-6 transition-colors hover:bg-lime">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-ink text-lime">
                <Phone className="h-5 w-5" />
              </span>
              <span>
                <span className="block text-sm text-ink/60">Prefer to talk?</span>
                <span className="font-semibold">{SITE.phone}</span>
              </span>
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
