import type { CSSProperties } from "react";
import { Car, Check, Headset, House, PlugZap, ReceiptText, ShieldCheck } from "lucide-react";
import Tilt from "@/components/motion/Tilt";
import Reveal from "@/components/ui/Reveal";
import SectionHeading from "@/components/ui/SectionHeading";

/** Four promises as a bento grid. Each card has its own small animated illustration. */
export default function Promises() {
  return (
    <section className="bg-white py-28 md:py-36">
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <SectionHeading
          title={
            <>
              Four things you can <span className="text-leaf">count on.</span>
            </>
          }
          text="Whoever you speak to and whichever home we visit, these stay the same."
        />

        <div className="mt-16 grid gap-4 md:grid-cols-6">
          <Card index={0} tone="bg-mint" span="md:col-span-4" title="One booking at delivery" text="Charging is arranged when you collect your vehicle, so you're ready on day one.">
            <DeliveryVisual />
          </Card>
          <Card index={1} tone="bg-pale" span="md:col-span-2" title="A written quote first" text="Everything is itemised in writing after your site survey. No work starts until you approve it.">
            <ReceiptVisual />
          </Card>
          <Card index={2} tone="bg-mint" span="md:col-span-2" title="Safe installation" text="Every job follows the same safety standard and is tested before handover.">
            <ShieldVisual />
          </Card>
          <Card index={3} tone="bg-lime" span="md:col-span-4" title="One point of contact" text="ZA ChargeX handles your questions, scheduling and any claim, start to finish.">
            <ChatVisual />
          </Card>
        </div>
      </div>
    </section>
  );
}

function Card({ index, title, text, tone, span, children }: { index: number; title: string; text: string; tone: string; span: string; children: React.ReactNode }) {
  return (
    <Reveal delay={(index % 2) * 0.12} y={50} className={span}>
      <Tilt className={`group flex h-full min-h-[420px] flex-col justify-between overflow-hidden rounded-[2rem] p-7 md:p-10 ${tone}`}>
        <div className="relative flex flex-1 items-center justify-center py-6">{children}</div>
        <div>
          <h3 className="display text-3xl md:text-4xl">{title}</h3>
          <p className="mt-3 max-w-md text-ink/70">{text}</p>
        </div>
      </Tilt>
    </Reveal>
  );
}

/** Where a part of an illustration starts, and when it moves into place once its card is on screen (`.part`). */
const from = (transform: string, delay: number) => ({ "--reveal-from": transform, "--reveal-delay": `${delay}s` }) as CSSProperties;

function DeliveryVisual() {
  return (
    <div className="flex w-full max-w-lg items-center gap-3">
      <Node icon={<Car className="h-6 w-6" />} label="Showroom" />
      <div className="relative h-px flex-1 overflow-visible">
        <div className="absolute inset-0 border-t-2 border-dashed border-ink/15" />
        <div className="part part-solid absolute inset-0 origin-left border-t-2 border-lime" style={from("scaleX(0)", 0.4)} />
        <div className="part part-solid absolute inset-x-0 -top-[7px] flex justify-end" style={from("translateX(calc(-100% + 14px))", 0.4)}>
          <span className="h-3.5 w-3.5 rounded-full bg-lime shadow-[0_0_0_6px_rgba(61,220,42,0.2)]" />
        </div>
        <span className="absolute -top-9 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-ink px-3 py-1 text-xs font-semibold text-white">
          Day one
        </span>
      </div>
      <Node icon={<House className="h-6 w-6" />} label="Your home" accent badge={<PlugZap className="h-3.5 w-3.5" />} />
    </div>
  );
}

function Node({ icon, label, accent, badge }: { icon: React.ReactNode; label: string; accent?: boolean; badge?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-3">
      <span className={`relative flex h-16 w-16 items-center justify-center rounded-2xl ${accent ? "bg-lime" : "bg-white"} text-ink shadow-sm`}>
        {icon}
        {badge && (
          <span className="absolute -right-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full bg-ink text-lime">{badge}</span>
        )}
      </span>
      <span className="text-xs font-semibold uppercase tracking-wider text-muted">{label}</span>
    </div>
  );
}

function ReceiptVisual() {
  const rows = [
    { k: "Installation", v: "Itemised" },
    { k: "Materials", v: "Itemised" },
  ];
  return (
    <div className="part part-solid w-full max-w-[260px]" style={from("translateY(30px) rotate(-3deg)", 0)}>
      <div className="-rotate-3 rounded-2xl bg-white p-5 shadow-[0_20px_50px_-20px_rgba(11,26,13,0.3)] max-lg:shadow-lift transition-[rotate] duration-500 group-hover:rotate-0">
      <div className="flex items-center gap-2 text-sm font-semibold">
        <ReceiptText className="h-4 w-4 text-leaf" /> Your quote
      </div>
      <div className="mt-4 space-y-3 border-t border-dashed border-ink/15 pt-4 text-sm">
        {rows.map((r, i) => (
          <div key={r.k} className="part flex justify-between gap-3" style={from("translateX(-10px)", 0.4 + i * 0.15)}>
            <span className="text-muted">{r.k}</span>
            <span className="text-right font-semibold">{r.v}</span>
          </div>
        ))}
      </div>
      <div className="mt-4 flex justify-between border-t border-ink/10 pt-3 text-sm">
        <span className="text-muted">Surprises</span>
        <span className="font-mono font-semibold text-leaf">0</span>
      </div>
      </div>
    </div>
  );
}

function ShieldVisual() {
  return (
    <div className="relative flex h-48 w-48 items-center justify-center">
      {/* Still rings; on large screens they pulse outwards (.pulse-ring) */}
      {["scale-75 opacity-50", "scale-95 opacity-30", "scale-[1.15] opacity-15"].map((ring, i) => (
        <span key={ring} className={`pulse-ring absolute inset-0 rounded-full border border-lime ${ring} lg:scale-100`} style={{ animationDelay: `${i}s` }} />
      ))}
      <span
        className="part part-solid relative flex h-24 w-24 items-center justify-center rounded-[1.75rem] bg-lime text-ink shadow-[0_20px_50px_-10px_rgba(61,220,42,0.6)] max-lg:shadow-lift"
        style={from("scale(0)", 0.2)}
      >
        <ShieldCheck className="h-11 w-11" strokeWidth={1.75} />
      </span>
      {["Tested", "Earthed", "Signed off"].map((t, i) => (
        <span
          key={t}
          style={from("scale(0.6)", 0.6 + i * 0.15)}
          className={`part absolute flex items-center gap-1 whitespace-nowrap rounded-full bg-white px-2.5 py-1 text-xs font-semibold shadow-md ${
            ["-left-6 top-4", "-right-8 top-1/2", "bottom-0 left-2"][i]
          }`}
        >
          <Check className="h-3 w-3 text-leaf" strokeWidth={3} /> {t}
        </span>
      ))}
    </div>
  );
}

function ChatVisual() {
  const bubble = "translateY(16px) scale(0.95)";
  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <div className="part self-end rounded-3xl rounded-br-md bg-white px-5 py-3 text-sm shadow-sm" style={from(bubble, 0.2)}>
        Who do I call if something&apos;s wrong?
      </div>
      <div className="part flex items-start gap-3 self-start rounded-3xl rounded-bl-md bg-ink px-5 py-3 text-sm text-white" style={from(bubble, 0.7)}>
        <Headset className="mt-0.5 h-4 w-4 shrink-0 text-lime" />
        Just us. Every claim is acknowledged within 1 working day.
      </div>
      <span className="part ml-2 flex items-center gap-1.5 text-xs font-semibold text-ink/60" style={from("none", 1.2)}>
        <span className="h-1.5 w-1.5 rounded-full bg-ink" /> ZA ChargeX team
      </span>
    </div>
  );
}
