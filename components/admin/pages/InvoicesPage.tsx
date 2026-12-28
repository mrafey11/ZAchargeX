"use client";

import { Plus, ReceiptText } from "lucide-react";
import { day, money } from "@/lib/admin/format";
import { usePackages } from "@/lib/admin/hooks";
import { options } from "@/lib/admin/labels";
import type { Invoice } from "@/lib/admin/types";
import { DataList, FilterDate, Filters, FilterSelect, useFilters, usePage } from "../data-list";
import { Badge, ButtonLink, PageHeader } from "../ui";

export default function InvoicesPage() {
  const { all } = useFilters();
  const result = usePage<Invoice>("/invoices", all);
  const packages = usePackages();
  const add = (
    <ButtonLink href="/admin/invoices/new" icon={Plus}>
      New invoice
    </ButtonLink>
  );
  return (
    <>
      <PageHeader title="Invoices">{add}</PageHeader>
      <Filters placeholder="Number, name, phone or email">
        <FilterSelect name="status" label="Any status" options={[{ value: "open", label: "Unpaid (all open)" }, ...options(["draft", "sent", "partially_paid", "paid", "overdue", "cancelled"])]} />
        <FilterSelect name="package" label="Any package" options={[...(packages.data?.packages ?? []).map((p) => ({ value: p.key, label: p.name })), { value: "custom", label: "Custom" }]} />
        <FilterDate name="from" label="From" />
        <FilterDate name="to" label="To" />
      </Filters>
      <DataList
        result={result}
        href={(i) => `/admin/invoices/${i.id}`}
        columns={[
          { label: "Number", cell: (i) => <span className="whitespace-nowrap">{i.number}</span> },
          { label: "Customer", cell: (i) => i.clientName },
          { label: "Package", cell: (i) => i.packageName || "Custom" },
          { label: "Status", cell: (i) => <Badge value={i.status} /> },
          { label: "Issued", cell: (i) => <span className="whitespace-nowrap">{day(i.issueDate)}</span> },
          { label: "Due", cell: (i) => <span className="whitespace-nowrap">{day(i.dueDate)}</span> },
          { label: "Total", align: "right", cell: (i) => <span className="whitespace-nowrap">{money(i.total)}</span> },
          { label: "Balance", align: "right", cell: (i) => <span className="whitespace-nowrap font-semibold">{i.status === "cancelled" ? "–" : money(i.balance)}</span> },
        ]}
        empty={{ icon: ReceiptText, title: "No invoices yet", text: "Create one from an accepted quotation, or start here.", action: add }}
      />
    </>
  );
}
