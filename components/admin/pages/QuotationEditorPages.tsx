"use client";

import { useParams, useSearchParams } from "next/navigation";
import { useFreshKey, useRecord, useSettings } from "@/lib/admin/hooks";
import type { QuotationDetail } from "@/lib/admin/types";
import { useClient } from "../ClientPicker";
import DocumentEditor from "../DocumentEditor";
import { BackLink, Loaded, PageHeader } from "../ui";

export function NewQuotationPage() {
  const params = useSearchParams();
  const leadId = params.get("leadId");
  const customerId = params.get("customerId");
  const settings = useSettings();
  const fresh = useFreshKey();
  const client = useClient(leadId ? "lead" : "customer", leadId ?? customerId);
  const wanted = !!(leadId ?? customerId);
  return (
    <>
      <BackLink href="/admin/quotations">All quotations</BackLink>
      <PageHeader title="New quotation" text="It is saved as a draft. You can check the PDF before sending." />
      <Loaded result={settings}>
        {(s) => (wanted ? <Loaded result={client}>{(c) => <DocumentEditor key={fresh} kind="quotation" settings={s} initialClient={c} />}</Loaded> : <DocumentEditor key={fresh} kind="quotation" settings={s} />)}
      </Loaded>
    </>
  );
}

export function EditQuotationPage() {
  const { id } = useParams<{ id: string }>();
  const settings = useSettings();
  const fresh = useFreshKey();
  const quotation = useRecord<QuotationDetail>(`/quotations/${id}`);
  return (
    <>
      <BackLink href={`/admin/quotations/${id}`}>Back to the quotation</BackLink>
      <Loaded result={quotation}>
        {(q) => (
          <>
            <PageHeader title={`Edit ${q.number}`} text={q.status === "draft" ? undefined : "This was already sent. Saving turns it back into a draft, so send it again afterwards."} />
            <Loaded result={settings}>{(s) => <DocumentEditor key={fresh} kind="quotation" settings={s} existing={q} />}</Loaded>
          </>
        )}
      </Loaded>
    </>
  );
}
