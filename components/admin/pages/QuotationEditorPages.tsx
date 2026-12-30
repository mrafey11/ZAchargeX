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
  const siteVisit = params.get("type") === "site_visit";
  const settings = useSettings();
  const fresh = useFreshKey();
  const client = useClient(leadId ? "lead" : "customer", leadId ?? customerId);
  const wanted = !!(leadId ?? customerId);
  return (
    <>
      <BackLink href="/admin/quotations">All quotations</BackLink>
      <PageHeader title={siteVisit ? "New site visit quotation" : "New quotation"} text="It is saved as a draft. You can check the PDF before sending." />
      <Loaded result={settings}>
        {(s) => (wanted ? <Loaded result={client}>{(c) => <DocumentEditor key={fresh} kind="quotation" settings={s} siteVisit={siteVisit} initialClient={c} />}</Loaded> : <DocumentEditor key={fresh} kind="quotation" settings={s} siteVisit={siteVisit} />)}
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
            <PageHeader title={`Edit ${q.number}`} />
            {q.status === "draft" ? (
              <Loaded result={settings}>{(s) => <DocumentEditor key={fresh} kind="quotation" settings={s} existing={q} />}</Loaded>
            ) : (
              <p className="rounded-2xl bg-amber-100 px-5 py-3.5 font-medium text-amber-900">This quotation was already sent, so it is locked. Go back and use &quot;Create revised quotation&quot; to change it.</p>
            )}
          </>
        )}
      </Loaded>
    </>
  );
}
