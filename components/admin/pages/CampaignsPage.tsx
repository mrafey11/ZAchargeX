"use client";

import { Megaphone, Plus } from "lucide-react";
import { dateTime } from "@/lib/admin/format";
import { options, PLACEMENT_OPTIONS, placementLabel } from "@/lib/admin/labels";
import type { Campaign } from "@/lib/admin/types";
import { DataList, Filters, FilterSelect, useFilters, usePage } from "../data-list";
import { Badge, ButtonLink, PageHeader } from "../ui";

export default function CampaignsPage() {
  const { all } = useFilters();
  const result = usePage<Campaign>("/campaigns", all);
  const add = (
    <ButtonLink href="/admin/campaigns/new" icon={Plus}>
      New campaign
    </ButtonLink>
  );
  return (
    <>
      <PageHeader title="Campaigns" text="Offers shown on the website. They appear and disappear by themselves on the dates you choose.">
        {add}
      </PageHeader>
      <Filters placeholder="Campaign title">
        <FilterSelect name="status" label="Any status" options={options(["draft", "scheduled", "active", "paused", "ended"])} />
        <FilterSelect name="placement" label="Any place" options={PLACEMENT_OPTIONS} />
      </Filters>
      <DataList
        result={result}
        href={(c) => `/admin/campaigns/${c.id}`}
        columns={[
          { label: "Title", cell: (c) => <span className="break-words">{c.title}</span> },
          { label: "Status", cell: (c) => <Badge value={c.status} /> },
          { label: "Shown as", cell: (c) => <span className="whitespace-nowrap">{placementLabel(c.placement)}</span> },
          { label: "Starts", cell: (c) => <span className="whitespace-nowrap">{dateTime(c.startsAt)}</span> },
          { label: "Ends", cell: (c) => <span className="whitespace-nowrap">{dateTime(c.endsAt)}</span> },
          { label: "Views", align: "right", desktopOnly: true, cell: (c) => c.stats.views },
          { label: "Leads", align: "right", cell: (c) => <span className="font-semibold">{c.stats.leads}</span> },
        ]}
        empty={{ icon: Megaphone, title: "No campaigns yet", text: "Create one to show an offer on the website and collect enquiries.", action: add }}
      />
    </>
  );
}
