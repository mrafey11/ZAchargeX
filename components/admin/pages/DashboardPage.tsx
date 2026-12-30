"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { Inbox, Megaphone } from "lucide-react";
import { dateTime, money, today } from "@/lib/admin/format";
import { useMe, useRecord } from "@/lib/admin/hooks";
import { placementLabel, sourceLabel } from "@/lib/admin/labels";
import type { Dashboard } from "@/lib/admin/types";
import { LinkedRows } from "../linked";
import { Badge, Card, EmptyState, Loaded, PageHeader, Skeleton, Stat } from "../ui";

const CashChart = dynamic(() => import("../CashChart"), { loading: () => <Skeleton className="h-[21.25rem]" /> });

export default function DashboardPage() {
  const { data: user } = useMe();
  const dashboard = useRecord<Dashboard>("/dashboard");
  return (
    <>
      <PageHeader title={user ? `Hello, ${user.fullName.split(" ")[0]}` : "Dashboard"} text="Where things stand right now." />
      <Loaded result={dashboard}>{(d) => <Overview data={d} />}</Loaded>
    </>
  );
}

function Overview({ data: { sales, money: cash, quotations } }: { data: Dashboard }) {
  const month = new Date(`${today()}T00:00:00Z`).toLocaleDateString("en-GB", { month: "long", timeZone: "UTC" });
  return (
    <div className="grid grid-cols-1 gap-5">
      <div className="grid grid-cols-2 gap-3 md:gap-5 xl:grid-cols-4">
        {sales && (
          <>
            <Stat label="New leads" value={String(sales.newLeads)} note="Not contacted yet" href="/admin/leads?status=new" />
            <Stat label="Follow-ups due" value={String(sales.followUpsDue)} note="Today or earlier" bad={sales.followUpsDue > 0} href="/admin/leads?followUp=due" />
          </>
        )}
        <Stat label="Open quotations" value={String(quotations.open)} note={`${money(quotations.openTotal)} waiting for an answer`} href="/admin/quotations?status=sent" />
        {sales && !cash && <Stat label="Active campaigns" value={String(sales.activeCampaigns.length)} note="On the website now" href="/admin/campaigns?status=active" />}
        {cash && (
          <Stat
            label="Unpaid invoices"
            value={String(cash.outstandingCount)}
            note={
              <>
                {money(cash.outstanding)} owed
                {cash.overdueCount > 0 && <span className="block font-medium text-red-700">{cash.overdueCount} overdue</span>}
              </>
            }
            href="/admin/invoices?status=open"
          />
        )}
      </div>

      {cash && (
        <>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 md:gap-5">
            <Stat label={`Income in ${month}`} value={money(cash.moneyIn)} href="/admin/payments" />
            <Stat label={`Expenses in ${month}`} value={money(cash.moneyOut)} href="/admin/expenses" />
            <Stat label={`Net in ${month}`} value={money(cash.net)} bad={cash.net.startsWith("-")} href="/admin/cash-flow" />
          </div>
          <Card
            title="Last 6 months"
            action={
              <Link href="/admin/cash-flow" className="text-sm font-semibold text-leaf underline">
                Open cash flow
              </Link>
            }
          >
            {cash.months.some((m) => m.moneyIn !== "0.00" || m.moneyOut !== "0.00") ? <CashChart series={cash.months} step="month" /> : <p className="py-10 text-center text-muted">Payments and expenses will be charted here.</p>}
          </Card>
        </>
      )}

      {sales && (
        <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-2">
          <Card
            title="Latest leads"
            action={
              <Link href="/admin/leads" className="text-sm font-semibold text-leaf underline">
                All leads
              </Link>
            }
          >
            {sales.latestLeads.length ? (
              <LinkedRows
                rows={sales.latestLeads}
                href={(l) => `/admin/leads/${l.id}`}
                main={(l) => l.name}
                sub={(l) => `${l.campaignTitle ?? sourceLabel(l.source)}, ${dateTime(l.createdAt)}`}
                end={(l) => <Badge value={l.status} />}
              />
            ) : (
              <EmptyState icon={Inbox} title="No leads yet" text="Website bookings and enquiries appear here by themselves." />
            )}
          </Card>
          <Card
            title="Active campaigns"
            action={
              <Link href="/admin/campaigns" className="text-sm font-semibold text-leaf underline">
                All campaigns
              </Link>
            }
          >
            {sales.activeCampaigns.length ? (
              <LinkedRows
                rows={sales.activeCampaigns}
                href={(c) => `/admin/campaigns/${c.id}`}
                main={(c) => c.title}
                sub={(c) => `${placementLabel(c.placement)}, ends ${dateTime(c.endsAt)}`}
                end={(c) => <span className="shrink-0 text-sm font-semibold">{c.leads === 1 ? "1 lead" : `${c.leads} leads`}</span>}
              />
            ) : (
              <EmptyState icon={Megaphone} title="Nothing running" text="Publish a campaign to show an offer on the website." />
            )}
          </Card>
        </div>
      )}
    </div>
  );
}
