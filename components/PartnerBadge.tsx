import Image from "next/image";
import { Handshake } from "lucide-react";
import { PARTNER } from "@/lib/site";

/** The partner statement, with official logos beside it once they are added in lib/site.ts. */
export default function PartnerBadge({ className = "" }: { className?: string }) {
  return (
    <div className={`inline-flex flex-wrap items-center gap-3 rounded-3xl border border-lime/60 bg-white/90 py-2 pl-2 pr-5 text-sm font-semibold lg:bg-white/80 lg:backdrop-blur ${className}`}>
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-lime">
        <Handshake className="h-[18px] w-[18px]" />
      </span>
      <span className="min-w-0 flex-1">{PARTNER.statement}</span>
      {PARTNER.logos.map((l) => (
        <Image key={l.src} {...l} alt={l.alt} className="h-5 w-auto" />
      ))}
    </div>
  );
}
