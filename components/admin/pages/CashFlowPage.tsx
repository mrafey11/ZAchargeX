"use client";

import { useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { FileSpreadsheet } from "lucide-react";
import { api, download, query } from "@/lib/admin/api";
import { addDays, day, money, today } from "@/lib/admin/format";
import { methodLabel } from "@/lib/admin/labels";
import type { CashFlow } from "@/lib/admin/types";
import CashChart, { BarList } from "../CashChart";
import { FilterDate, useFilters } from "../data-list";
import { useToast } from "../feedback";
import { Button, Card, Loaded, PageHeader, Stat } from "../ui";

function presets() {
  const now = today();
  const monthStart = `${now.slice(0, 7)}-01`;
  const lastMonthEnd = addDays(monthStart, -1);
  return [
    { label: "This month", from: monthStart, to: now },
    { label: "Last month", from: `${lastMonthEnd.slice(0, 7)}-01`, to: lastMonthEnd },
    { label: "Last 90 days", from: addDays(now, -89), to: now },
    { label: "This year", from: `${now.slice(0, 4)}-01-01`, to: now },
  ];
}

export default function CashFlowPage() {
  const { get, set } = useFilters();
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const period = query({ from: get("from"), to: get("to") });
  const flow = useQuery({ queryKey: ["/cash-flow", period], queryFn: ({ signal }) => api.get<CashFlow>(`/cash-flow${period}`, signal), placeholderData: keepPreviousData });
  return (
    <>
      <PageHeader title="Cash flow" text={flow.data && `${day(flow.data.from)} to ${day(flow.data.to)}`}>
        <Button
          variant="outline"
          icon={FileSpreadsheet}
          busy={busy}
          onClick={async () => {
            setBusy(true);
            await download(`/cash-flow/export.csv${period}`).catch((e: Error) => toast(e.message, "bad"));
            setBusy(false);
          }}
        >
          Export CSV
        </Button>
      </PageHeader>
      <div className="mb-5 flex flex-wrap items-center gap-2">
        {presets().map((p) => {
          const current = flow.data?.from === p.from && flow.data.to === p.to;
          return (
            <Button key={p.label} variant={current ? "dark" : "outline"} aria-pressed={current} onClick={() => set({ from: p.from, to: p.to })}>
              {p.label}
            </Button>
          );
        })}
        <FilterDate name="from" label="From" />
        <FilterDate name="to" label="To" />
      </div>
      <Loaded result={flow}>
        {(f) => (
          <div className={`grid gap-5 transition-opacity ${flow.isPlaceholderData ? "opacity-60" : ""}`}>
            <div className="grid gap-4 sm:grid-cols-3">
              <Stat label="Money in" value={money(f.moneyIn)} />
              <Stat label="Money out" value={money(f.moneyOut)} />
              <Stat label="Net cash flow" value={money(f.net)} bad={f.net.startsWith("-")} note={f.net.startsWith("-") ? "More went out than came in" : undefined} />
            </div>
            <Card title={f.step === "day" ? "By day" : "By month"}>
              {f.moneyIn === "0.00" && f.moneyOut === "0.00" ? <p className="py-10 text-center text-muted">No payments or expenses in this period.</p> : <CashChart series={f.series} step={f.step} />}
            </Card>
            <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-2">
              <Card title="Expenses by category">
                {f.expensesByCategory.length ? <BarList kind="out" rows={f.expensesByCategory.map((c) => ({ label: c.name, amount: c.amount }))} /> : <p className="text-muted">No expenses in this period.</p>}
              </Card>
              <Card title="Payments by method">
                {f.paymentsByMethod.length ? <BarList kind="in" rows={f.paymentsByMethod.map((m) => ({ label: methodLabel(m.method), amount: m.amount }))} /> : <p className="text-muted">No payments in this period.</p>}
              </Card>
            </div>
            <div>
              <h2 className="mb-3 text-lg font-semibold">Owed to you today</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <Stat label="Outstanding" value={money(f.outstanding)} note={`${f.outstandingCount} unpaid ${f.outstandingCount === 1 ? "invoice" : "invoices"}`} href="/admin/invoices?status=open" />
                <Stat label="Overdue" value={money(f.overdue)} bad={f.overdueCount > 0} note={`${f.overdueCount} past the due date`} href="/admin/invoices?status=overdue" />
              </div>
            </div>
          </div>
        )}
      </Loaded>
    </>
  );
}
