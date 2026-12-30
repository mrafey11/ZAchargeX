"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { CalendarCheck, Plus } from "lucide-react";
import { dateTime, day } from "@/lib/admin/format";
import type { Booking } from "@/lib/admin/types";
import { AREAS } from "@/lib/booking";
import { DataList, FilterDate, Filters, FilterSelect, useFilters, usePage } from "../data-list";
import { InstallationCell, InstallationFilters } from "../installation";
import { Badge, Button, PageHeader } from "../ui";

const same = (values: readonly string[]) => values.map((value) => ({ value, label: value }));

// Downloaded when it is first opened.
const LeadDialog = dynamic(() => import("../LeadDialog"));

export default function BookingsPage() {
  const { all } = useFilters();
  const result = usePage<Booking>("/bookings", all);
  const [adding, setAdding] = useState(false);
  return (
    <>
      <PageHeader title="Bookings" text="From the website booking form, or added by your team. Open one to work on its lead.">
        <Button icon={Plus} onClick={() => setAdding(true)}>
          Add booking
        </Button>
      </PageHeader>
      <Filters placeholder="Reference, name, phone or email">
        <FilterSelect name="area" label="Any area" options={same(AREAS)} />
        <InstallationFilters />
        <FilterDate name="from" label="Delivery from" />
        <FilterDate name="to" label="to" />
      </Filters>
      <DataList
        result={result}
        href={(b) => `/admin/leads/${b.leadId}`}
        columns={[
          { label: "Name", cell: (b) => b.name },
          { label: "Phone", cell: (b) => b.phone ?? "–" },
          { label: "Car", cell: (b) => b.vehicle },
          { label: "Package", cell: (b) => <InstallationCell of={b} /> },
          { label: "EV delivery", cell: (b) => <span className="whitespace-nowrap">{day(b.deliveryDate)}</span> },
          { label: "Area", cell: (b) => b.area },
          { label: "Lead", cell: (b) => <Badge value={b.leadStatus} /> },
          { label: "Reference", cell: (b) => <span className="whitespace-nowrap font-mono text-sm">{b.reference}</span> },
          { label: "Booked", cell: (b) => <span className="whitespace-nowrap">{dateTime(b.createdAt)}</span> },
        ]}
        empty={{ icon: CalendarCheck, title: "No bookings yet", text: "New website bookings appear here straight away." }}
      />
      {adding && <LeadDialog booking onClose={() => setAdding(false)} />}
    </>
  );
}
