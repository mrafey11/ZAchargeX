import { money } from "@/lib/admin/format";
import type { Totals } from "@/lib/admin/types";

export default function TotalRows({ totals, className = "", children }: { totals?: Totals; className?: string; children?: React.ReactNode }) {
  const row = (label: string, value: string, strong = false) => (
    <div className={`flex items-baseline justify-between gap-4 ${strong ? "border-t border-ink/10 pt-3 text-xl font-semibold" : ""}`}>
      <dt className={strong ? "" : "text-muted"}>{label}</dt>
      <dd className="tabular-nums">{value}</dd>
    </div>
  );
  return (
    <dl className={`space-y-2.5 ${className}`} aria-live="polite">
      {row("Subtotal", totals ? money(totals.subtotal) : "–")}
      {row("Discount", totals ? money(totals.discountTotal) : "–")}
      {row("Tax", totals ? money(totals.taxTotal) : "–")}
      {row("Total", totals ? money(totals.total) : "–", true)}
      {children}
    </dl>
  );
}
