"use client";

import { useParams } from "next/navigation";
import { useState } from "react";
import { FileText, MapPin, Pencil, ReceiptText } from "lucide-react";
import { dateOf } from "@/lib/admin/format";
import { useMe, useRecord } from "@/lib/admin/hooks";
import { sourceLabel } from "@/lib/admin/labels";
import type { CustomerDetail } from "@/lib/admin/types";
import { LinkedDocuments, LinkedRows } from "../linked";
import { BackLink, Badge, Button, ButtonLink, Card, Details, EmailLink, Loaded, PageHeader, PhoneLink } from "../ui";
import { CustomerDialog } from "./CustomersPage";

export default function CustomerPage() {
  const { id } = useParams<{ id: string }>();
  const customer = useRecord<CustomerDetail>(`/customers/${id}`);
  return (
    <>
      <BackLink href="/admin/customers">All customers</BackLink>
      <Loaded result={customer}>{(c) => <CustomerView customer={c} />}</Loaded>
    </>
  );
}

function CustomerView({ customer }: { customer: CustomerDetail }) {
  const { data: me } = useMe();
  const [editing, setEditing] = useState(false);
  return (
    <>
      <PageHeader title={customer.name} text={`Customer since ${dateOf(customer.createdAt)}`}>
        <Button variant="outline" icon={Pencil} onClick={() => setEditing(true)}>
          Edit
        </Button>
        <ButtonLink variant="outline" href={`/admin/quotations/new?customerId=${customer.id}`} icon={FileText}>
          New quotation
        </ButtonLink>
        <ButtonLink variant="outline" href={`/admin/quotations/new?type=site_visit&customerId=${customer.id}`} icon={MapPin}>
          Site visit quotation
        </ButtonLink>
        {me?.role !== "sales" && (
          <ButtonLink href={`/admin/invoices/new?customerId=${customer.id}`} icon={ReceiptText}>
            New invoice
          </ButtonLink>
        )}
      </PageHeader>
      <div className="grid items-start gap-5 lg:grid-cols-2">
        <Card title="Details">
          <Details
            items={[
              ["Phone", customer.phone && <PhoneLink key="p" phone={customer.phone} />],
              ["Email", customer.email && <EmailLink key="e" email={customer.email} />],
              ["Address", customer.address],
              ["City", customer.city],
              ["Tax number (NTN)", customer.taxNumber],
              ["Notes", customer.notes],
            ]}
          />
        </Card>
        <div className="grid grid-cols-1 gap-5">
          {me?.role !== "sales" && (
            <Card title="Invoices">
              {customer.invoices.length ? <LinkedDocuments rows={customer.invoices} base="/admin/invoices" /> : <p className="text-muted">No invoices yet.</p>}
            </Card>
          )}
          <Card title="Quotations">
            {customer.quotations.length ? <LinkedDocuments rows={customer.quotations} base="/admin/quotations" /> : <p className="text-muted">No quotations yet.</p>}
          </Card>
          {me?.role !== "accounts" && (
            <Card title="Enquiries">
              {customer.leads.length ? (
                <LinkedRows
                  rows={customer.leads}
                  href={(l) => `/admin/leads/${l.id}`}
                  main={(l) => dateOf(l.createdAt)}
                  sub={(l) => l.message || sourceLabel(l.source)}
                  end={(l) => <Badge value={l.status} />}
                />
              ) : (
                <p className="text-muted">No enquiries. This customer was added directly.</p>
              )}
            </Card>
          )}
        </div>
      </div>
      {editing && <CustomerDialog customer={customer} onClose={() => setEditing(false)} />}
    </>
  );
}
