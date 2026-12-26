"use client";

import { CalendarCheck } from "lucide-react";
import { dateTime, day } from "@/lib/admin/format";
import type { Booking } from "@/lib/admin/types";
import { AREAS, VEHICLES } from "@/lib/booking";
import { DataList, FilterDate, Filters, FilterSelect, useFilters, usePage } from "../data-list";
import { Badge, PageHeader } from "../ui";

const same = (values: readonly string[]) => values.map((value) => ({ value, label: value }));

export default function BookingsPage() {
  const { all } = useFilters();
  const result = usePage<Booking>("/bookings", all);
  return (
    <>
      <PageHeader title="Bookings" text="Sent through the website booking form. Open one to work on its lead." />
      <Filters placeholder="Reference, name, phone or email">
        <FilterSelect name="area" label="Any area" options={same(AREAS)} />
        <FilterSelect name="vehicle" label="Any vehicle" options={same(VEHICLES)} />
        <FilterDate name="from" label="Delivery from" />
        <FilterDate name="to" label="to" />
      </Filters>
      <DataList
        result={result}
        href={(b) => `/admin/leads/${b.leadId}`}
        columns={[
          { label: "Name", cell: (b) => b.name },
          { label: "Phone", cell: (b) => b.phone ?? "–" },
          { label: "Vehicle", cell: (b) => b.vehicle },
          { label: "EV delivery", cell: (b) => <span className="whitespace-nowrap">{day(b.deliveryDate)}</span> },
          { label: "Area", cell: (b) => b.area },
          { label: "Lead", cell: (b) => <Badge value={b.leadStatus} /> },
          { label: "Reference", cell: (b) => <span className="whitespace-nowrap font-mono text-sm">{b.reference}</span> },
          { label: "Booked", cell: (b) => <span className="whitespace-nowrap">{dateTime(b.createdAt)}</span> },
        ]}
        empty={{ icon: CalendarCheck, title: "No bookings yet", text: "New website bookings appear here straight away." }}
      />
    </>
  );
}
