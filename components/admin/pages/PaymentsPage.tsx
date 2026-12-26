"use client";

import { Banknote } from "lucide-react";
import { day, money } from "@/lib/admin/format";
import { METHOD_OPTIONS, methodLabel } from "@/lib/admin/labels";
import type { Payment } from "@/lib/admin/types";
import { DataList, FilterDate, Filters, FilterSelect, useFilters, usePage } from "../data-list";
import { Badge, ButtonLink, PageHeader } from "../ui";

export default function PaymentsPage() {
  const { all } = useFilters();
  const result = usePage<Payment>("/payments", all);
  return (
    <>
      <PageHeader title="Payments" text="Open an unpaid invoice to record one.">
        <ButtonLink href="/admin/invoices?status=open" icon={Banknote}>
          Unpaid invoices
        </ButtonLink>
      </PageHeader>
      <Filters placeholder="Invoice, customer or reference">
        <FilterSelect name="method" label="Any method" options={METHOD_OPTIONS} />
        <FilterSelect name="state" label="Valid and voided" options={[{ value: "valid", label: "Valid only" }, { value: "voided", label: "Voided only" }]} />
        <FilterDate name="from" label="From" />
        <FilterDate name="to" label="To" />
      </Filters>
      <DataList
        result={result}
        href={(p) => `/admin/invoices/${p.invoiceId}`}
        columns={[
          { label: "Invoice", cell: (p) => <span className="whitespace-nowrap">{p.invoiceNumber}</span> },
          { label: "Customer", cell: (p) => p.clientName },
          { label: "Date", cell: (p) => <span className="whitespace-nowrap">{day(p.paidOn)}</span> },
          { label: "Method", cell: (p) => methodLabel(p.method) },
          { label: "Reference", cell: (p) => p.reference || "–" },
          { label: "Status", cell: (p) => <Badge value={p.voidedAt ? "voided" : "paid"} label={p.voidedAt ? "Voided" : "Received"} /> },
          { label: "Amount", align: "right", cell: (p) => <span className={`whitespace-nowrap font-semibold ${p.voidedAt ? "text-muted line-through" : ""}`}>{money(p.amount)}</span> },
        ]}
        empty={{ icon: Banknote, title: "No payments yet", text: "They appear here once recorded on an invoice." }}
      />
    </>
  );
}
