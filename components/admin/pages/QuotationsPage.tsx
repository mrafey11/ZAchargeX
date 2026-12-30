"use client";

import { FileText, MapPin, Plus } from "lucide-react";
import { day, money } from "@/lib/admin/format";
import { usePackages } from "@/lib/admin/hooks";
import { documentLabel, packageFilter, QUOTATION_STATUSES } from "@/lib/admin/labels";
import type { Quotation } from "@/lib/admin/types";
import { DataList, FilterDate, Filters, FilterSelect, useFilters, usePage } from "../data-list";
import { Badge, ButtonLink, PageHeader } from "../ui";

export default function QuotationsPage() {
  const { all } = useFilters();
  const result = usePage<Quotation>("/quotations", all);
  const packages = usePackages();
  const add = (
    <ButtonLink href="/admin/quotations/new" icon={Plus}>
      New quotation
    </ButtonLink>
  );
  return (
    <>
      <PageHeader title="Quotations">
        <ButtonLink variant="outline" href="/admin/quotations/new?type=site_visit" icon={MapPin}>
          New site visit quotation
        </ButtonLink>
        {add}
      </PageHeader>
      <Filters placeholder="Number, name, phone or email">
        <FilterSelect name="status" label="Any status" options={QUOTATION_STATUSES} />
        <FilterSelect name="package" label="Any package" options={packageFilter(packages.data?.packages)} />
        <FilterDate name="from" label="From" />
        <FilterDate name="to" label="To" />
      </Filters>
      <DataList
        result={result}
        href={(q) => `/admin/quotations/${q.id}`}
        columns={[
          { label: "Number", cell: (q) => <span className="whitespace-nowrap">{q.number}</span> },
          { label: "Client", cell: (q) => q.clientName },
          { label: "Package", cell: (q) => documentLabel(q) },
          { label: "Status", cell: (q) => <Badge value={q.status} /> },
          { label: "Date", cell: (q) => <span className="whitespace-nowrap">{day(q.issueDate)}</span> },
          { label: "Valid until", cell: (q) => <span className="whitespace-nowrap">{day(q.validUntil)}</span> },
          { label: "Invoice", cell: (q) => <span className="whitespace-nowrap">{q.invoiceNumber ?? "–"}</span> },
          { label: "Total", align: "right", cell: (q) => <span className="whitespace-nowrap">{money(q.total)}</span> },
        ]}
        empty={{ icon: FileText, title: "No quotations yet", text: "Start one here, or from a lead.", action: add }}
      />
    </>
  );
}
