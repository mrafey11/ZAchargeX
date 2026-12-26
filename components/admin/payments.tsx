"use client";

import { useState } from "react";
import { api } from "@/lib/admin/api";
import { day, money, today } from "@/lib/admin/format";
import { useAction } from "@/lib/admin/hooks";
import { METHOD_OPTIONS, methodLabel } from "@/lib/admin/labels";
import type { InvoiceDetail, InvoicePayment } from "@/lib/admin/types";
import { uuid } from "@/lib/uuid";
import { Dialog } from "./feedback";
import { FormError, Input, Select, Textarea } from "./form";
import ReasonDialog from "./ReasonDialog";
import { Badge, Button, Card } from "./ui";

export function PaymentDialog({ invoice, onClose }: { invoice: InvoiceDetail; onClose: () => void }) {
  const [submissionId] = useState(uuid); // one per open dialog: retrying never pays twice
  const save = useAction((body: Record<string, unknown>) => api.post<InvoiceDetail>("/payments", body), {
    success: (i) => (i.status === "paid" ? `${i.number} is paid in full` : `Payment recorded. ${money(i.balance)} still to pay.`),
    onDone: onClose,
  });
  return (
    <Dialog title={`Payment for ${invoice.number}`} onClose={onClose}>
      <form
        className="grid gap-5 sm:grid-cols-2"
        onSubmit={(e) => {
          e.preventDefault();
          save.run({ ...Object.fromEntries(new FormData(e.currentTarget)), invoiceId: invoice.id, submissionId });
        }}
      >
        <Input
          label="Amount (Rs.)"
          name="amount"
          inputMode="decimal"
          required
          defaultValue={invoice.balance.replace(/\.00$/, "")}
          errors={save.errors}
          hint={`Balance: ${money(invoice.balance)}. Enter less for a part payment.`}
          className="sm:col-span-2"
        />
        <Input label="Date" name="paidOn" type="date" required max={today()} defaultValue={today()} errors={save.errors} />
        <Select label="Method" name="method" defaultValue="cash" options={METHOD_OPTIONS} errors={save.errors} />
        <Input label="Reference" name="reference" optional maxLength={120} placeholder="Transaction or cheque number" errors={save.errors} className="sm:col-span-2" />
        <Textarea label="Note" name="note" optional rows={2} maxLength={1000} errors={save.errors} className="sm:col-span-2" />
        <div className="space-y-5 sm:col-span-2">
          <FormError>{save.formError}</FormError>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" busy={save.busy}>
              Record payment
            </Button>
          </div>
        </div>
      </form>
    </Dialog>
  );
}

export function PaymentsCard({ payments }: { payments: InvoicePayment[] }) {
  const [voiding, setVoiding] = useState<InvoicePayment | null>(null);
  return (
    <Card title="Payments">
      {payments.length ? (
        <ul className="divide-y divide-ink/8">
          {payments.map((p) => (
            <li key={p.id} className="flex flex-wrap items-start justify-between gap-x-5 gap-y-2 py-3.5 first:pt-0 last:pb-0">
              <div className="min-w-0">
                <p className={`font-semibold tabular-nums ${p.voidedAt ? "text-muted line-through" : ""}`}>{money(p.amount)}</p>
                <p className="mt-0.5 break-words text-sm text-muted">
                  {day(p.paidOn)}, {methodLabel(p.method).toLowerCase()}
                  {p.reference && `, ref. ${p.reference}`}
                  {p.recordedBy && `, by ${p.recordedBy}`}
                </p>
                {p.note && <p className="mt-0.5 break-words text-sm">{p.note}</p>}
                {p.voidedAt && <p className="mt-0.5 break-words text-sm text-red-700">Voided: {p.voidReason}</p>}
              </div>
              {p.voidedAt ? (
                <Badge value="voided" />
              ) : (
                <Button small variant="danger" onClick={() => setVoiding(p)}>
                  Void
                </Button>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-muted">No payments yet.</p>
      )}
      {voiding && (
        <ReasonDialog
          title={`Void the payment of ${money(voiding.amount)}?`}
          text="Use this for a mistake or a bounced payment. It stays on file, no longer counts, and the invoice balance goes back up."
          action="Void payment"
          path={`/payments/${voiding.id}/void`}
          success="Payment voided"
          onClose={() => setVoiding(null)}
        />
      )}
    </Card>
  );
}
