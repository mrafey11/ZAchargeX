"use client";

import Link from "next/link";
import { useState } from "react";
import { History } from "lucide-react";
import { dateTime, money, sentence } from "@/lib/admin/format";
import { options } from "@/lib/admin/labels";
import type { AuditEntry } from "@/lib/admin/types";
import { DataList, FilterDate, Filters, FilterSelect, useFilters, usePage } from "../data-list";
import { Dialog } from "../feedback";
import { PageHeader } from "../ui";

export default function AuditLogPage() {
  const { all } = useFilters();
  const result = usePage<AuditEntry>("/audit-log", all);
  const [open, setOpen] = useState<AuditEntry | null>(null);
  return (
    <>
      <PageHeader title="Audit log" text="Who changed financial records, customers, staff and settings. Nobody can edit or delete these entries." />
      <Filters placeholder="Document number, name or amount">
        <FilterSelect name="entityType" label="Any record" options={options(["quotation", "invoice", "payment", "expense", "customer", "staff", "settings"])} />
        <FilterDate name="from" label="From" />
        <FilterDate name="to" label="To" />
      </Filters>
      <DataList
        result={result}
        onOpen={setOpen}
        columns={[
          { label: "Record", cell: (a) => a.label },
          { label: "Type", cell: (a) => sentence(a.entityType) },
          { label: "What happened", cell: (a) => sentence(a.action) },
          { label: "By", cell: (a) => a.by ?? "System" },
          { label: "When", cell: (a) => <span className="whitespace-nowrap">{dateTime(a.at)}</span> },
        ]}
        empty={{ icon: History, title: "Nothing recorded yet" }}
      />
      {open && <EntryDialog entry={open} onClose={() => setOpen(null)} />}
    </>
  );
}

const PAGES: Record<string, string> = { quotation: "/admin/quotations", invoice: "/admin/invoices", customer: "/admin/customers" };
const HIDDEN = new Set(["id", "createdAt", "submissionId", "leadId", "customerId", "invoiceId", "quotationId", "categoryId"]);

const label = (key: string) => sentence(key.replace(/([A-Z])/g, " $1").toLowerCase());

const MONEY = new Set(["amount", "subtotal", "discountTotal", "taxTotal", "total", "amountPaid", "balance"]);

function text(value: unknown, key = ""): string {
  if (value === null || value === undefined || value === "") return "–";
  if (typeof value === "string" && MONEY.has(key)) return money(value);
  if (Array.isArray(value)) return value.map((v: Record<string, string>) => `${v.description}: ${v.quantity} × ${money(v.unitPrice)} = ${money(v.lineTotal)}`).join("\n");
  if (typeof value === "boolean") return value ? "Yes" : "No";
  if (typeof value === "string" && /^\d{4}-\d{2}-\d{2}T/.test(value)) return dateTime(value);
  return typeof value === "object" ? JSON.stringify(value) : String(value);
}

function EntryDialog({ entry, onClose }: { entry: AuditEntry; onClose: () => void }) {
  const { before, after } = entry;
  const keys = [...new Set([...Object.keys(before ?? {}), ...Object.keys(after ?? {})])]
    .filter((k) => !HIDDEN.has(k))
    .filter((k) => (before ? text(before[k]) !== text(after?.[k]) : text(after?.[k]) !== "–"));
  const page = PAGES[entry.entityType];
  return (
    <Dialog title={entry.label} onClose={onClose} wide>
      <p className="text-muted">
        {sentence(entry.action)} by {entry.by ?? "the system"}, {dateTime(entry.at)}
      </p>
      {keys.length > 0 ? (
        <dl className="mt-6 divide-y divide-ink/8">
          {keys.map((k) => (
            <div key={k} className="grid gap-1 py-3 sm:grid-cols-[10rem_1fr] sm:gap-4">
              <dt className="text-sm text-muted">{label(k)}</dt>
              <dd className="min-w-0 whitespace-pre-line break-words">
                {before && <span className="mb-1 block text-muted line-through">{text(before[k], k)}</span>}
                {text(after?.[k], k)}
              </dd>
            </div>
          ))}
        </dl>
      ) : (
        <p className="mt-6">No field values were changed.</p>
      )}
      {page && (
        <Link href={`${page}/${entry.entityId}`} onClick={onClose} className="mt-6 inline-block font-semibold text-leaf underline">
          Open this {entry.entityType}
        </Link>
      )}
    </Dialog>
  );
}
