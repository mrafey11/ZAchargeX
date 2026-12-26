"use client";

import { useState } from "react";
import { FileDown, RefreshCw } from "lucide-react";
import { api, download } from "@/lib/admin/api";
import { dateTime, money } from "@/lib/admin/format";
import { useAction } from "@/lib/admin/hooks";
import type { EmailLog, InvoiceDetail, QuotationDetail, SentEmail } from "@/lib/admin/types";
import { TotalRows } from "./DocumentEditor";
import { Dialog, useToast } from "./feedback";
import { FormError, Input, Textarea } from "./form";
import { Button, Card, EmailBadge } from "./ui";

export function DocumentItems({ doc, children }: { doc: QuotationDetail | InvoiceDetail; children?: React.ReactNode }) {
  return (
    <Card title="Items">
      <ul className="divide-y divide-ink/8">
        {doc.items.map((i) => (
          <li key={i.id} className="flex items-start justify-between gap-5 py-3.5 first:pt-0">
            <div className="min-w-0">
              <p className="break-words font-medium">{i.description}</p>
              <p className="mt-0.5 text-sm text-muted">
                {i.quantity} × {money(i.unitPrice)}
                {i.discountPercent !== "0" && `, ${i.discountPercent}% discount`}
                {i.taxPercent !== "0" && `, ${i.taxPercent}% tax`}
              </p>
            </div>
            <p className="shrink-0 font-semibold tabular-nums">{money(i.lineTotal)}</p>
          </li>
        ))}
      </ul>
      <TotalRows totals={doc} className="ml-auto mt-4 max-w-sm border-t border-ink/10 pt-4">
        {children}
      </TotalRows>
      {(doc.notes || doc.terms) && (
        <div className="mt-8 grid gap-6 border-t border-ink/8 pt-6 sm:grid-cols-2">
          {doc.notes && <TextBlock title="Notes" text={doc.notes} />}
          {doc.terms && <TextBlock title="Terms" text={doc.terms} />}
        </div>
      )}
    </Card>
  );
}

const TextBlock = ({ title, text }: { title: string; text: string }) => (
  <div>
    <p className="text-sm font-semibold">{title}</p>
    <p className="mt-1 whitespace-pre-line break-words text-[15px] text-muted">{text}</p>
  </div>
);

export function PdfButton({ path }: { path: string }) {
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  return (
    <Button
      variant="outline"
      icon={FileDown}
      busy={busy}
      onClick={async () => {
        setBusy(true);
        await download(`${path}/pdf`).catch((e: Error) => toast(e.message, "bad"));
        setBusy(false);
      }}
    >
      PDF
    </Button>
  );
}

/** Emails the PDF. The document is marked as sent even if the mail server fails, and the email can be sent again. */
export function SendDialog({ path, number, email, onClose }: { path: string; number: string; email: string | null; onClose: () => void }) {
  const toast = useToast();
  const send = useAction((body: Record<string, unknown>) => api.post<{ emailSent: boolean }>(`${path}/send`, body), {
    onDone: ({ emailSent }) => {
      toast(emailSent ? `${number} sent` : "The email could not be sent. The reason is under Emails, where you can send it again.", emailSent ? "good" : "bad");
      onClose();
    },
  });
  return (
    <Dialog title={`Email ${number}`} onClose={onClose}>
      <form
        className="space-y-5"
        onSubmit={(e) => {
          e.preventDefault();
          send.run(Object.fromEntries(new FormData(e.currentTarget)));
        }}
      >
        <Input label="To" name="to" type="email" required defaultValue={email ?? ""} errors={send.errors} />
        <Textarea label="Message" name="message" rows={5} optional maxLength={2000} errors={send.errors} hint="Leave empty for a short standard message. The PDF is attached." />
        <FormError>{send.formError}</FormError>
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" busy={send.busy}>
            Send email
          </Button>
        </div>
      </form>
    </Dialog>
  );
}

export function EmailsCard({ emails }: { emails: SentEmail[] }) {
  if (!emails.length) return null;
  return (
    <Card title="Emails">
      <ul className="space-y-4">
        {emails.map((e) => (
          <SentEmailRow key={e.id} email={e} />
        ))}
      </ul>
    </Card>
  );
}

export function SentEmailRow({ email }: { email: SentEmail }) {
  const resend = useAction(() => api.post<EmailLog>(`/notifications/${email.id}/resend`), {
    success: (r) => (r.status === "sent" ? "Email sent" : undefined),
    toastErrors: true,
  });
  return (
    <li>
      <div className="flex items-center justify-between gap-3">
        <p className="min-w-0 truncate text-sm">{email.to}</p>
        <EmailBadge status={email.status} />
      </div>
      <p className="mt-1 text-sm text-muted">{email.sentAt ? `Sent ${dateTime(email.sentAt)}` : `Created ${dateTime(email.createdAt)}`}</p>
      {email.status === "failed" && <p className="mt-1 break-words text-sm text-red-700">{email.error}</p>}
      {(email.status === "failed" || email.status === "sent") && (
        <Button small variant="outline" icon={RefreshCw} className="mt-3" busy={resend.busy} onClick={() => resend.run(undefined)}>
          Send again
        </Button>
      )}
    </li>
  );
}
