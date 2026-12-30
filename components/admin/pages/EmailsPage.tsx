"use client";

import Link from "next/link";
import { useState } from "react";
import { Mail, RefreshCw } from "lucide-react";
import { api } from "@/lib/admin/api";
import { dateTime, sentence } from "@/lib/admin/format";
import { useAction, useMe } from "@/lib/admin/hooks";
import { options } from "@/lib/admin/labels";
import type { EmailLog, Role } from "@/lib/admin/types";
import { DataList, Filters, FilterSelect, useFilters, usePage } from "../data-list";
import { Dialog } from "../feedback";
import { FormError } from "../form";
import { Button, Details, EmailBadge, PageHeader } from "../ui";

const KINDS: Record<Role, string[]> = {
  admin: ["booking", "enquiry", "quotation", "invoice", "password_reset", "staff_invite"],
  sales: ["booking", "enquiry", "quotation"],
  accounts: ["quotation", "invoice"],
};

export default function EmailsPage() {
  const { all } = useFilters();
  const { data: me } = useMe();
  const result = usePage<EmailLog>("/notifications", all);
  const [openId, setOpenId] = useState<string | null>(null);
  const open = result.data?.data.find((e) => e.id === openId);
  return (
    <>
      <PageHeader title="Email log" text="Every email the system sends. A failed one can be sent again, and nothing is lost." />
      <Filters placeholder="Subject or recipient">
        <FilterSelect name="status" label="Any status" options={options(["sent", "failed", "pending"])} />
        <FilterSelect name="kind" label="Any type" options={options(me ? KINDS[me.role] : [])} />
      </Filters>
      <DataList
        result={result}
        onOpen={(e) => setOpenId(e.id)}
        columns={[
          { label: "Subject", cell: (e) => e.subject },
          { label: "To", cell: (e) => e.to },
          { label: "Type", cell: (e) => sentence(e.kind) },
          { label: "Status", cell: (e) => <EmailBadge status={e.status} /> },
          { label: "Created", cell: (e) => <span className="whitespace-nowrap">{dateTime(e.createdAt)}</span> },
        ]}
        empty={{ icon: Mail, title: "No emails yet", text: "Booking alerts, quotations and invoices you email are listed here." }}
      />
      {open && <EmailDialog email={open} onClose={() => setOpenId(null)} />}
    </>
  );
}

function EmailDialog({ email, onClose }: { email: EmailLog; onClose: () => void }) {
  const resend = useAction(() => api.post<EmailLog>(`/notifications/${email.id}/resend`), {
    success: (r) => (r.status === "sent" ? "Email sent" : undefined),
  });
  const record = email.leadId
    ? { href: `/admin/leads/${email.leadId}`, label: "Open lead" }
    : email.invoiceId
      ? { href: `/admin/invoices/${email.invoiceId}`, label: "Open invoice" }
      : email.quotationId
        ? { href: `/admin/quotations/${email.quotationId}`, label: "Open quotation" }
        : null;
  return (
    <Dialog title={email.subject} onClose={onClose}>
      <Details
        items={[
          ["To", email.to],
          ["Status", <EmailBadge key="s" status={email.status} />],
          ["Created", dateTime(email.createdAt)],
          ["Sent", dateTime(email.sentAt)],
          ["Attempts", String(email.attempts)],
          ["Record", record && <Link key="r" href={record.href} onClick={onClose} className="text-leaf underline">{record.label}</Link>],
        ]}
      />
      {email.error && email.status === "failed" && (
        <div className="mt-5 break-words rounded-2xl bg-red-50 p-4 text-sm text-red-700">
          <p className="font-semibold">Why it failed</p>
          <p className="mt-1">{email.error}</p>
        </div>
      )}
      <div className="mt-6 space-y-4">
        <FormError>{resend.formError}</FormError>
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
          {email.kind !== "password_reset" && email.kind !== "staff_invite" && (
            <Button icon={RefreshCw} busy={resend.busy} disabled={email.status === "sending"} onClick={() => resend.run(undefined)}>
              Send again
            </Button>
          )}
        </div>
      </div>
    </Dialog>
  );
}
