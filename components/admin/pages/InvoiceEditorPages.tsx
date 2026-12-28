"use client";

import { useParams, useSearchParams } from "next/navigation";
import { useFreshKey, useRecord, useSettings } from "@/lib/admin/hooks";
import type { InvoiceDetail } from "@/lib/admin/types";
import { useClient } from "../ClientPicker";
import DocumentEditor from "../DocumentEditor";
import { BackLink, Loaded, PageHeader } from "../ui";

export function NewInvoicePage() {
  const customerId = useSearchParams().get("customerId");
  const settings = useSettings();
  const fresh = useFreshKey();
  const client = useClient("customer", customerId);
  return (
    <>
      <BackLink href="/admin/invoices">All invoices</BackLink>
      <PageHeader title="New invoice" text="For a job that was quoted, open the quotation and use Create invoice instead." />
      <Loaded result={settings}>
        {(s) => (customerId ? <Loaded result={client}>{(c) => <DocumentEditor key={fresh} kind="invoice" settings={s} initialClient={c} />}</Loaded> : <DocumentEditor key={fresh} kind="invoice" settings={s} />)}
      </Loaded>
    </>
  );
}

export function EditInvoicePage() {
  const { id } = useParams<{ id: string }>();
  const settings = useSettings();
  const fresh = useFreshKey();
  const invoice = useRecord<InvoiceDetail>(`/invoices/${id}`);
  return (
    <>
      <BackLink href={`/admin/invoices/${id}`}>Back to the invoice</BackLink>
      <Loaded result={invoice}>
        {(i) => (
          <>
            <PageHeader title={`Edit ${i.number}`} />
            {i.status === "draft" ? (
              <Loaded result={settings}>{(s) => <DocumentEditor key={fresh} kind="invoice" settings={s} existing={i} />}</Loaded>
            ) : (
              <p className="rounded-2xl bg-amber-100 px-5 py-3.5 font-medium text-amber-900">This invoice was already issued, so it is locked. Cancel it and make a new one to change it.</p>
            )}
          </>
        )}
      </Loaded>
    </>
  );
}
