import type { Metadata } from "next";
import { CalendarCheck, PhoneCall, ScanSearch } from "lucide-react";
import { pageMetadata } from "@/lib/site";
import { getOptions } from "@/lib/options";
import BookingSection from "@/components/BookingSection";
import Reveal from "@/components/ui/Reveal";
import SectionHeading from "@/components/ui/SectionHeading";

export const metadata: Metadata = pageMetadata({
  path: "/book",
  title: "Book your installation",
  description: "Book your home EV charger installation in Islamabad or Rawalpindi, or request a quote. We'll call you to confirm your site survey.",
});

const next = [
  { icon: PhoneCall, title: "We call you", text: "To confirm your details and book your site survey." },
  { icon: ScanSearch, title: "Site survey", text: "We assess your home, then send you a written quote." },
  { icon: CalendarCheck, title: "Installation", text: "Starts only after you approve the quote. We aim to schedule it within 7 days after payment." },
];

export default async function BookPage() {
  const options = await getOptions();
  return (
    <main>
      <BookingSection options={options} />

      <section className="bg-white py-24 md:py-32">
        <div className="mx-auto max-w-7xl px-5 md:px-8">
          <SectionHeading title="What happens after you book." />
          <div className="relative mt-14 grid gap-4 md:grid-cols-3">
            <div aria-hidden className="absolute left-0 right-0 top-[3.25rem] hidden h-px bg-gradient-to-r from-lime via-lime/40 to-transparent md:block" />
            {next.map(({ icon: Icon, title, text }, i) => (
              <Reveal key={title} delay={i * 0.12}>
                <div className="relative h-full rounded-[2rem] p-6">
                  <span className="relative flex h-14 w-14 items-center justify-center rounded-2xl bg-lime ring-8 ring-white">
                    <Icon className="h-6 w-6" />
                  </span>
                  <p className="mt-8 font-mono text-sm text-muted">0{i + 1}</p>
                  <h3 className="mt-1 text-2xl font-semibold">{title}</h3>
                  <p className="mt-2 text-muted">{text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
