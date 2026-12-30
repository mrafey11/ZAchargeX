"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { Inbox, Plus } from "lucide-react";
import { dateTime, day, today } from "@/lib/admin/format";
import { LEAD_STATUSES, NOT_SPECIFIED, options, SOURCE_OPTIONS, sourceLabel } from "@/lib/admin/labels";
import { useAssignable } from "@/lib/admin/hooks";
import type { Lead } from "@/lib/admin/types";
import { DataList, FilterDate, Filters, FilterSelect, useFilters, usePage } from "../data-list";
import { InstallationCell, InstallationFilters } from "../installation";
import { Badge, Button, PageHeader } from "../ui";

// Downloaded when it is first opened.
const LeadDialog = dynamic(() => import("../LeadDialog"));

export default function LeadsPage() {
  const { all } = useFilters();
  const result = usePage<Lead>("/leads", all);
  const staff = useAssignable();
  const [adding, setAdding] = useState(false);
  return (
    <>
      <PageHeader title="Leads" text="Everyone who booked, enquired or was added by your team.">
        <Button icon={Plus} onClick={() => setAdding(true)}>
          Add lead
        </Button>
      </PageHeader>
      <Filters placeholder="Name, phone, email or booking reference">
        <FilterSelect name="status" label="Any status" options={options(LEAD_STATUSES)} />
        <FilterSelect name="source" label="Any source" options={SOURCE_OPTIONS} />
        <FilterSelect
          name="assigned"
          label="Assigned to anyone"
          options={[{ value: "me", label: "Assigned to me" }, { value: "none", label: "Not assigned" }, ...(staff.data ?? []).map((s) => ({ value: s.id, label: s.fullName }))]}
        />
        <InstallationFilters />
        <FilterSelect name="followUp" label="Any follow-up" options={[{ value: "due", label: "Follow-up due" }]} />
        <FilterDate name="from" label="From" />
        <FilterDate name="to" label="To" />
      </Filters>
      <DataList
        result={result}
        href={(l) => `/admin/leads/${l.id}`}
        columns={[
          {
            label: "Name",
            cell: (l) => (
              <>
                {l.name}
                {l.enquiryCount > 1 && <span className="ml-2 whitespace-nowrap text-sm font-medium text-leaf">{l.enquiryCount} enquiries</span>}
              </>
            ),
          },
          { label: "Contact", cell: (l) => l.phone ?? l.email },
          { label: "Car", cell: (l) => l.vehicleLabel || <span className="text-muted">{NOT_SPECIFIED}</span> },
          { label: "Package", cell: (l) => <InstallationCell of={l} /> },
          { label: "Status", cell: (l) => <Badge value={l.status} /> },
          { label: "Source", cell: (l) => l.campaignTitle ?? sourceLabel(l.source) },
          { label: "Assigned", cell: (l) => l.assignedName ?? <span className="text-muted">Nobody</span> },
          {
            label: "Follow-up",
            cell: (l) => (l.nextFollowUp ? <span className={l.nextFollowUp <= today() ? "font-semibold text-red-700" : ""}>{day(l.nextFollowUp)}</span> : "–"),
          },
          { label: "Received", cell: (l) => <span className="whitespace-nowrap">{dateTime(l.createdAt)}</span> },
        ]}
        empty={{ icon: Inbox, title: "No leads yet", text: "Website bookings appear here by themselves. You can also add one yourself." }}
      />
      {adding && <LeadDialog onClose={() => setAdding(false)} />}
    </>
  );
}
