"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { Check, FilePlus2, Pencil, ReceiptText, RotateCcw, X } from "lucide-react";
import { api } from "@/lib/admin/api";
import { dateTime, day } from "@/lib/admin/format";
import { useAction, useDraftOnly, useMe, useRecord } from "@/lib/admin/hooks";
import { chargerLabel, documentLabel, EARTHING_CHECKS } from "@/lib/admin/labels";
import type { QuotationDetail } from "@/lib/admin/types";
import { DocumentItems, EmailsCard, PdfButton, SendButtons, SendsCard, Warning } from "../DocumentView";
import { ConfirmDialog } from "../feedback";
import { LinkedRows } from "../linked";
import { BackLink, Badge, Button, ButtonLink, Card, Details, Loaded, PageHeader } from "../ui";

export default function QuotationPage() {
  const { id } = useParams<{ id: string }>();
  const quotation = useRecord<QuotationDetail>(`/quotations/${id}`);
  return (
    <>
      <BackLink href="/admin/quotations">All quotations</BackLink>
      <Loaded result={quotation}>{(q) => <QuotationView q={q} />}</Loaded>
    </>
  );
}

function QuotationView({ q }: { q: QuotationDetail }) {
  const router = useRouter();
  const { data: me } = useMe();
  const [open, setOpen] = useState<"reject" | null>(null);
  const path = `/quotations/${q.id}`;
  const move = useAction((status: string) => api.post(`${path}/status`, { status }), { success: "Quotation updated", toastErrors: true, onDone: () => setOpen(null) });
  const convert = useAction(() => api.post<{ invoiceId: string }>(`${path}/convert`), {
    success: "Invoice created as a draft",
    toastErrors: true,
    onDone: ({ invoiceId }) => router.push(`/admin/invoices/${invoiceId}`),
  });
  const revise = useAction(() => api.post<{ id: string }>(`${path}/revise`), { success: "Revised quotation created as a draft", toastErrors: true, onDone: ({ id }) => router.push(`/admin/quotations/${id}/edit`) });
  const draftOnly = useDraftOnly(q);
  const canInvoice = me?.role !== "sales";
  const invoiced = !!q.invoiceId && q.invoiceStatus !== "cancelled";
  const canRevise = q.status !== "draft" && q.status !== "superseded" && !invoiced;

  return (
    <>
      <PageHeader
        title={q.number}
        text={
          <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <Badge value={q.status} /> {documentLabel(q)}, {q.clientName}
          </span>
        }
      >
        <PdfButton path={path} number={q.number} />
        {q.status === "draft" && (
          <>
            <ButtonLink variant="outline" icon={Pencil} href={`/admin/quotations/${q.id}/edit`}>
              Edit
            </ButtonLink>
            {!draftOnly && (
              <Button variant="outline" icon={Check} busy={move.busy} onClick={() => move.run("sent")}>
                Mark as sent
              </Button>
            )}
          </>
        )}
        {canRevise && (
          <Button variant="outline" icon={FilePlus2} busy={revise.busy} onClick={() => revise.run(undefined)}>
            Create revised quotation
          </Button>
        )}
        {(q.status === "draft" || q.status === "sent") && !draftOnly && <SendButtons path={path} number={q.number} clientEmail={q.clientEmail} clientPhone={q.clientPhone} again={q.status === "sent"} />}
        {(q.status === "sent" || q.status === "expired") && (
          <Button variant="danger" icon={X} onClick={() => setOpen("reject")}>
            Rejected
          </Button>
        )}
        {q.status === "sent" && (
          <Button icon={Check} busy={move.busy} onClick={() => move.run("accepted")}>
            Accepted
          </Button>
        )}
        {(q.status === "accepted" || q.status === "rejected") && !q.invoiceId && (
          <Button variant="outline" icon={RotateCcw} busy={move.busy} onClick={() => move.run("sent")}>
            Undo answer
          </Button>
        )}
        {q.status === "accepted" && !q.invoiceId && canInvoice && (
          <Button icon={ReceiptText} busy={convert.busy} onClick={() => convert.run(undefined)}>
            Create invoice
          </Button>
        )}
      </PageHeader>

      {draftOnly && <Warning className="mb-5">Draft only for now. The {chargerLabel(q.chargerKw)} breaker, ELCB, SPD and cable sizes are not confirmed yet. Once an admin fills them in on the Packages page, edit this draft and select the package again.</Warning>}
      {q.status === "expired" && <p className="mb-5 rounded-2xl bg-amber-100 px-5 py-3.5 font-medium text-amber-900">This quotation expired on {day(q.validUntil)}. Create a revised quotation to offer it again.</p>}
      {q.status === "superseded" && <p className="mb-5 rounded-2xl bg-ink/8 px-5 py-3.5 font-medium">A newer version replaced this quotation, so it can no longer be accepted.</p>}
      {q.status === "draft" && q.needsEarthingCheck && !q.earthingCheck && (
        <p className="mb-5 rounded-2xl bg-amber-100 px-5 py-3.5 font-medium text-amber-900">This package has no earthing. Before sending, edit the quotation and choose &quot;Existing earthing checked&quot; or &quot;To be checked at site visit&quot;.</p>
      )}
      {q.status === "accepted" && !q.invoiceId && !canInvoice && <p className="mb-5 rounded-2xl bg-pale px-5 py-3.5 font-medium">Accepted. Someone in Accounts can now create the invoice.</p>}

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <DocumentItems doc={q} />
        <div className="grid grid-cols-1 gap-5">
          <Card title="Prepared for">
            <Details
              narrow
              items={[
                ["Name", q.clientName],
                ["Phone", q.clientPhone],
                ["Email", q.clientEmail],
                ["Address", [q.clientAddress, q.clientCity].filter(Boolean).join(", ")],
                ["Car", q.vehicle],
                ...(q.packageKey ? ([["Charger type", chargerLabel(q.chargerKw)]] as [string, string][]) : []),
                ...(q.needsEarthingCheck ? ([["Earthing", q.earthingCheck ? EARTHING_CHECKS[q.earthingCheck] : "Not chosen yet"]] as [string, string][]) : []),
              ]}
            />
            <div className="mt-5 flex flex-wrap gap-x-4 gap-y-2 text-sm font-semibold text-leaf">
              {q.leadId && me?.role !== "accounts" && <Link href={`/admin/leads/${q.leadId}`} className="underline">Open lead</Link>}
              {q.customerId && <Link href={`/admin/customers/${q.customerId}`} className="underline">Open customer</Link>}
            </div>
          </Card>
          <Card title="Dates">
            <Details
              items={[
                ["Date", day(q.issueDate)],
                ["Valid until", day(q.validUntil)],
                ["Sent", dateTime(q.sentAt)],
                ...(q.decidedAt ? ([[q.status === "accepted" ? "Accepted" : "Rejected", dateTime(q.decidedAt)]] as [string, string][]) : []),
                ...(q.invoiceNumber
                  ? ([["Invoice", canInvoice ? <Link key="i" href={`/admin/invoices/${q.invoiceId}`} className="text-leaf underline">{q.invoiceNumber}</Link> : q.invoiceNumber]] as [string, React.ReactNode][])
                  : []),
              ]}
            />
          </Card>
          {q.revisions.length > 0 && (
            <Card title="Other versions">
              <LinkedRows rows={q.revisions} href={(r) => `/admin/quotations/${r.id}`} main={(r) => r.number} end={(r) => <Badge value={r.status} />} />
            </Card>
          )}
          <SendsCard sends={q.sends} />
          <EmailsCard emails={q.emails} />
        </div>
      </div>

      {open === "reject" && (
        <ConfirmDialog
          title={`Mark ${q.number} as rejected?`}
          text="Use this when the client says no. You can undo this later."
          action="Mark as rejected"
          danger
          busy={move.busy}
          onConfirm={() => move.run("rejected")}
          onClose={() => setOpen(null)}
        />
      )}
    </>
  );
}
