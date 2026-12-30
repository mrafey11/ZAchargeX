"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { Ban, Banknote, Check, Pencil } from "lucide-react";
import { api } from "@/lib/admin/api";
import { dateTime, day, money } from "@/lib/admin/format";
import { useAction, useDraftOnly, useMe, useRecord, useSettings } from "@/lib/admin/hooks";
import { chargerLabel, documentLabel } from "@/lib/admin/labels";
import type { InvoiceDetail } from "@/lib/admin/types";
import { DocumentItems, EmailsCard, PdfButton, SendButtons, SendsCard, Warning } from "../DocumentView";
import { PaymentDialog, PaymentsCard } from "../payments";
import ReasonDialog from "../ReasonDialog";
import { BackLink, Badge, Button, ButtonLink, Card, Details, Loaded, PageHeader } from "../ui";

export default function InvoicePage() {
  const { id } = useParams<{ id: string }>();
  const invoice = useRecord<InvoiceDetail>(`/invoices/${id}`);
  return (
    <>
      <BackLink href="/admin/invoices">All invoices</BackLink>
      <Loaded result={invoice}>{(i) => <InvoiceView invoice={i} />}</Loaded>
    </>
  );
}

function InvoiceView({ invoice: i }: { invoice: InvoiceDetail }) {
  const [open, setOpen] = useState<"cancel" | "pay" | null>(null);
  const path = `/invoices/${i.id}`;
  const issue = useAction(() => api.post(`${path}/issue`), { success: `${i.number} issued`, toastErrors: true });
  const draftOnly = useDraftOnly(i);
  const { data: settings } = useSettings();
  const { data: me } = useMe();
  const noBank = settings && !settings.bankAccount && (
    <>
      No bank account is saved, so this invoice doesn&apos;t say where to pay. {me?.role === "admin" ? <Link href="/admin/settings" className="underline">Add it in Settings</Link> : "Ask an admin to add it in Settings"} first, or send it anyway.
    </>
  );
  const draft = i.status === "draft";
  const cancelled = i.status === "cancelled";
  const payable = i.status === "sent" || i.status === "partially_paid" || i.status === "overdue";
  return (
    <>
      <PageHeader
        title={i.number}
        text={
          <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <Badge value={i.status} /> {documentLabel(i)}, {i.clientName}
          </span>
        }
      >
        <PdfButton path={path} number={i.number} />
        {draft && (
          <>
            <ButtonLink variant="outline" icon={Pencil} href={`/admin/invoices/${i.id}/edit`}>
              Edit
            </ButtonLink>
            {!draftOnly && (
              <Button variant="outline" icon={Check} busy={issue.busy} onClick={() => issue.run(undefined)}>
                Mark as sent
              </Button>
            )}
          </>
        )}
        {!cancelled && !draftOnly && <SendButtons warning={noBank} path={path} number={i.number} clientEmail={i.clientEmail} clientPhone={i.clientPhone} again={!draft} />}
        {payable && (
          <Button icon={Banknote} onClick={() => setOpen("pay")}>
            Record payment
          </Button>
        )}
      </PageHeader>

      {draftOnly && <Warning className="mb-5">Draft only for now. The {chargerLabel(i.chargerKw)} breaker, ELCB, SPD and cable sizes are not confirmed yet. Once an admin fills them in on the Packages page, edit this draft and select the package again.</Warning>}
      {draft && noBank && <Warning className="mb-5">{noBank}</Warning>}
      {cancelled && (
        <p className="mb-5 rounded-2xl bg-ink/8 px-5 py-3.5">
          <span className="font-semibold">Cancelled {dateTime(i.cancelledAt)}.</span> {i.cancelReason}
        </p>
      )}

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="grid grid-cols-1 gap-5">
          <DocumentItems doc={i}>
            {!draft && !cancelled && (
              <>
                <div className="flex justify-between gap-4">
                  <dt className="text-muted">Paid</dt>
                  <dd className="tabular-nums">{money(i.amountPaid)}</dd>
                </div>
                <div className="flex justify-between gap-4 text-lg font-semibold">
                  <dt>Balance due</dt>
                  <dd className="tabular-nums">{money(i.balance)}</dd>
                </div>
              </>
            )}
          </DocumentItems>
          {!draft && <PaymentsCard payments={i.payments} />}
        </div>
        <div className="grid grid-cols-1 gap-5">
          <Card title="Billed to">
            <Details
              narrow
              items={[
                ["Name", i.clientName],
                ["Phone", i.clientPhone],
                ["Email", i.clientEmail],
                ["Address", [i.clientAddress, i.clientCity].filter(Boolean).join(", ")],
                ["Car", i.vehicle],
                ...(i.packageKey ? ([["Charger type", chargerLabel(i.chargerKw)]] as [string, string][]) : []),
              ]}
            />
            <Link href={`/admin/customers/${i.customerId}`} className="mt-5 inline-block text-sm font-semibold text-leaf underline">
              Open customer
            </Link>
          </Card>
          <Card title="Dates">
            <Details
              items={[
                ["Issued", draft ? "Not yet" : day(i.issueDate)],
                ["Due", day(i.dueDate)],
                ...(i.quotationNumber
                  ? ([["Quotation", <Link key="q" href={`/admin/quotations/${i.quotationId}`} className="text-leaf underline">{i.quotationNumber}</Link>]] as [string, React.ReactNode][])
                  : []),
              ]}
            />
          </Card>
          <SendsCard sends={i.sends} />
          <EmailsCard emails={i.emails} />
          {!cancelled && i.amountPaid === "0.00" && (
            <Button variant="danger" icon={Ban} onClick={() => setOpen("cancel")}>
              Cancel invoice
            </Button>
          )}
        </div>
      </div>

      {open === "pay" && <PaymentDialog invoice={i} onClose={() => setOpen(null)} />}
      {open === "cancel" && (
        <ReasonDialog
          title={`Cancel ${i.number}?`}
          text="The invoice stays on file marked as cancelled. This can't be undone. To change an issued invoice, cancel it and make a new one."
          action="Cancel invoice"
          path={`${path}/cancel`}
          success={`${i.number} cancelled`}
          onClose={() => setOpen(null)}
        />
      )}
    </>
  );
}
