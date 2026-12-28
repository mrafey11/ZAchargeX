"use client";

import { motion } from "motion/react";
import { BrickWall, Car, Gauge, MapPin, ParkingSquare } from "lucide-react";
import { CITIES } from "@/lib/content";
import type { Options } from "@/lib/booking";
import { EASE } from "@/lib/motion";
import Reveal from "@/components/ui/Reveal";
import SectionHeading from "@/components/ui/SectionHeading";

const needs = [
  { icon: ParkingSquare, title: "A home parking space", text: "Where you park your EV overnight." },
  { icon: BrickWall, title: "A wall for the charger", text: "Somewhere a wall charger can be installed near that space." },
  { icon: Gauge, title: "Supply checked at survey", text: "We assess your electrical load and supply capacity for you." },
];

/** Service area page body: cities, what your home needs, and vehicles. */
export default function ServiceArea({ cars }: { cars: Options["cars"] }) {
  return (
    <>
      <section className="bg-white py-28 md:py-36">
        <div className="mx-auto max-w-7xl px-5 md:px-8">
          <SectionHeading title="Two cities, every neighbourhood." />
          <div className="mt-14 grid gap-4 md:grid-cols-2">
            {CITIES.map((c, i) => (
              <motion.div
                key={c.name}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.9, delay: i * 0.12, ease: EASE }}
                whileHover={{ y: -6 }}
                className={`relative overflow-hidden rounded-[2rem] p-8 md:p-12 ${i === 0 ? "bg-lime" : "bg-pale"}`}
              >
                <MapPin className="h-8 w-8" />
                <h3 className="display mt-16 text-6xl md:text-7xl">{c.name}</h3>
                <p className="mt-4 max-w-sm text-lg text-ink/75">{c.text}</p>
                <span className="display text-outline pointer-events-none absolute right-8 top-8 text-[6rem] leading-none md:right-12 md:top-10">0{i + 1}</span>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-mint py-28 md:py-36">
        <div className="mx-auto max-w-7xl px-5 md:px-8">
          <SectionHeading title="What your home needs." text="Not sure if your home qualifies? The site survey confirms it before anything is installed." />
          <div className="mt-14 grid gap-4 md:grid-cols-3">
            {needs.map(({ icon: Icon, title, text }, i) => (
              <Reveal key={title} delay={i * 0.1}>
                <div className="flex h-full items-start gap-5 rounded-[2rem] bg-white p-7">
                  <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-pale text-leaf">
                    <Icon className="h-6 w-6" />
                  </span>
                  <div>
                    <h3 className="text-xl font-semibold">{title}</h3>
                    <p className="mt-1 text-muted">{text}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-white py-28 md:py-36">
        <div className="mx-auto grid max-w-7xl items-center gap-14 px-5 md:px-8 lg:grid-cols-2">
          <SectionHeading
            title="For electric and plug-in hybrid cars."
            text="Is your car not on the list? Choose “Other” when you book and tell us the model."
          />
          <div className="space-y-3">
            {cars.map((c, i) => (
              <Reveal key={c.brand} delay={i * 0.08}>
                <div className="group flex items-center gap-4 rounded-[2rem] border border-ink/10 p-3 pr-7 transition-colors duration-500 hover:border-lime hover:bg-mint">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-ink text-lime">
                    <Car className="h-5 w-5" />
                  </span>
                  <div>
                    <h3 className="text-xl font-semibold">{c.brand}</h3>
                    <p className="text-muted">{c.vehicles.map((v) => v.replace(`${c.brand} `, "")).join(", ")}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
