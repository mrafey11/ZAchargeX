"use client";

import { useState } from "react";
import { day, money } from "@/lib/admin/format";
import type { CashPeriod } from "@/lib/admin/types";

// Checked for colour-blind readers. Direction (up or down) says the same thing without colour.
const IN = "#239a1a";
const OUT = "#7a5cd6";

const compact = (n: number) => {
  const size = Math.abs(n);
  if (size >= 1e6) return `${+(n / 1e6).toFixed(1)}M`;
  return size >= 1e4 ? `${+(n / 1e3).toFixed(1)}K` : n.toLocaleString("en");
};

/** A round step that gives about four gridlines. */
function niceStep(range: number) {
  const raw = range / 4 || 1;
  const power = 10 ** Math.floor(Math.log10(raw));
  return ([1, 2, 5, 10].find((m) => m * power >= raw) ?? 10) * power;
}

/** Money in grows up from the line, money out grows down. Numbers here only set bar heights. */
export default function CashChart({ series, step }: { series: CashPeriod[]; step: "day" | "month" }) {
  const [active, setActive] = useState<number | null>(null);
  const rows = series.map((s) => ({ ...s, up: Number(s.moneyIn), down: Number(s.moneyOut) }));
  const name = (period: string, long = false) =>
    step === "day"
      ? long ? day(period) : new Date(`${period}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" })
      : new Date(`${period}T00:00:00Z`).toLocaleDateString("en-GB", { month: long ? "long" : "short", year: long ? "numeric" : "2-digit", timeZone: "UTC" });

  const maxUp = Math.max(...rows.map((r) => r.up));
  const maxDown = Math.max(...rows.map((r) => r.down));
  const unit = niceStep(maxUp + maxDown);
  const top = Math.ceil(maxUp / unit);
  const bottom = Math.ceil(maxDown / unit);
  const total = (top + bottom) * unit || 1;
  const ticks = Array.from({ length: top + bottom + 1 }, (_, i) => (top - i) * unit);
  const line = (top * unit) / total; // where zero sits, from the top
  const every = Math.ceil(rows.length / 7);
  const shown = active === null ? null : rows[active];

  return (
    <div>
      <ul className="mb-4 flex gap-5 text-sm text-muted">
        <li className="flex items-center gap-2"><span className="h-3 w-3 rounded-[3px]" style={{ background: IN }} /> Money in</li>
        <li className="flex items-center gap-2"><span className="h-3 w-3 rounded-[3px]" style={{ background: OUT }} /> Money out</li>
      </ul>
      <div className="flex gap-3">
        <div className="relative h-60 w-11 shrink-0 text-right text-xs tabular-nums text-muted" aria-hidden>
          {ticks.map((t) => (
            <span key={t} className="absolute right-0 -translate-y-1/2" style={{ top: `${((top * unit - t) / total) * 100}%` }}>
              {compact(Math.abs(t))}
            </span>
          ))}
        </div>
        <div className="min-w-0 flex-1">
          <div
            role="group"
            tabIndex={0}
            aria-label={`Money in and out by ${step}. Use the left and right arrow keys to read each ${step}. The same numbers are in the table below.`}
            className="relative h-60 rounded-lg outline-none focus-visible:ring-4 focus-visible:ring-lime/30"
            onPointerMove={(e) => {
              const box = e.currentTarget.getBoundingClientRect();
              setActive(Math.min(rows.length - 1, Math.max(0, Math.floor(((e.clientX - box.left) / box.width) * rows.length))));
            }}
            onPointerLeave={() => setActive(null)}
            onBlur={() => setActive(null)}
            onKeyDown={(e) => {
              const move = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
              if (!move) return;
              e.preventDefault();
              setActive((a) => Math.min(rows.length - 1, Math.max(0, a === null ? (move > 0 ? 0 : rows.length - 1) : a + move)));
            }}
          >
            {ticks.map((t) => (
              <div key={t} className={`absolute inset-x-0 border-t ${t === 0 ? "border-ink/40" : "border-ink/8"}`} style={{ top: `${((top * unit - t) / total) * 100}%` }} />
            ))}
            <div className="absolute inset-0 flex">
              {rows.map((r, i) => (
                <div key={r.period} className={`relative min-w-0 flex-1 transition-colors ${i === active ? "bg-ink/5" : ""}`}>
                  {r.up > 0 && <div className="absolute inset-x-px mx-auto max-w-6 rounded-t" style={{ background: IN, bottom: `${(1 - line) * 100}%`, height: `max(2px, ${(r.up / total) * 100}%)` }} />}
                  {r.down > 0 && <div className="absolute inset-x-px mx-auto max-w-6 rounded-b" style={{ background: OUT, top: `calc(${line * 100}% + 1px)`, height: `max(2px, ${(r.down / total) * 100}%)` }} />}
                </div>
              ))}
            </div>
            {shown && active !== null && (
              <div
                role="status"
                className="pointer-events-none absolute top-2 z-10 w-44 rounded-2xl bg-ink p-3.5 text-sm text-white shadow-xl"
                style={active < rows.length / 2 ? { left: `min(calc(${((active + 1) / rows.length) * 100}% + 8px), calc(100% - 11rem))` } : { right: `min(calc(${((rows.length - active) / rows.length) * 100}% + 8px), calc(100% - 11rem))` }}
              >
                <p className="text-white/70">{name(shown.period, true)}</p>
                <TipRow color={IN} value={money(shown.moneyIn)} label="in" />
                <TipRow color={OUT} value={money(shown.moneyOut)} label="out" />
              </div>
            )}
          </div>
          <div className="mt-2 flex text-xs text-muted" aria-hidden>
            {rows.map((r, i) => (
              <span key={r.period} className="relative h-4 min-w-0 flex-1">
                {i % every === 0 && <span className="absolute left-1/2 -translate-x-1/2 whitespace-nowrap">{name(r.period)}</span>}
              </span>
            ))}
          </div>
        </div>
      </div>
      <details className="mt-5 text-sm">
        <summary className="w-fit cursor-pointer font-semibold text-leaf">Show as a table</summary>
        <div className="mt-3 max-h-80 overflow-auto rounded-2xl ring-1 ring-ink/10">
          <table className="w-full text-left">
            <thead className="sticky top-0 bg-mint text-muted">
              <tr>
                <th scope="col" className="px-4 py-2.5 font-medium">{step === "day" ? "Day" : "Month"}</th>
                <th scope="col" className="px-4 py-2.5 text-right font-medium">In</th>
                <th scope="col" className="px-4 py-2.5 text-right font-medium">Out</th>
              </tr>
            </thead>
            <tbody className="tabular-nums">
              {rows.map((r) => (
                <tr key={r.period} className="border-t border-ink/5">
                  <td className="px-4 py-2">{name(r.period, true)}</td>
                  <td className="px-4 py-2 text-right">{money(r.moneyIn)}</td>
                  <td className="px-4 py-2 text-right">{money(r.moneyOut)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  );
}

const TipRow = ({ color, value, label }: { color: string; value: string; label: string }) => (
  <p className="mt-1.5 flex items-center gap-2">
    <span className="h-0.5 w-3 rounded-full" style={{ background: color }} />
    <strong className="font-semibold">{value}</strong>
    <span className="text-white/70">{label}</span>
  </p>
);

/** Parts of a total, largest first, as thin bars with the amount beside each. */
export function BarList({ rows, kind }: { rows: { label: string; amount: string }[]; kind: "in" | "out" }) {
  const most = Math.max(...rows.map((r) => Number(r.amount)), 1);
  return (
    <ul className="space-y-4">
      {rows.map((r) => (
        <li key={r.label}>
          <div className="flex items-baseline justify-between gap-4">
            <span className="min-w-0 break-words">{r.label}</span>
            <span className="font-semibold tabular-nums">{money(r.amount)}</span>
          </div>
          <div className="mt-1.5 h-2 rounded-r bg-mint">
            <div className="h-2 rounded-r" style={{ background: kind === "in" ? IN : OUT, width: `${Math.max(1, (Number(r.amount) / most) * 100)}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}
