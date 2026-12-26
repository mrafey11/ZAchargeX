"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Contact, Plus } from "lucide-react";
import { api } from "@/lib/admin/api";
import { dateOf } from "@/lib/admin/format";
import { useAction } from "@/lib/admin/hooks";
import type { Customer } from "@/lib/admin/types";
import { DataList, Filters, useFilters, usePage } from "../data-list";
import { Dialog } from "../feedback";
import { FormError, Input, Textarea } from "../form";
import { Button, PageHeader } from "../ui";

export default function CustomersPage() {
  const { all } = useFilters();
  const result = usePage<Customer>("/customers", all);
  const [adding, setAdding] = useState(false);
  return (
    <>
      <PageHeader title="Customers" text="People you quote and invoice.">
        <Button icon={Plus} onClick={() => setAdding(true)}>
          Add customer
        </Button>
      </PageHeader>
      <Filters placeholder="Name, phone, email or city" />
      <DataList
        result={result}
        href={(c) => `/admin/customers/${c.id}`}
        columns={[
          { label: "Name", cell: (c) => c.name },
          { label: "Phone", cell: (c) => c.phone ?? "–" },
          { label: "Email", cell: (c) => c.email ?? "–" },
          { label: "City", cell: (c) => c.city || "–" },
          { label: "Added", cell: (c) => dateOf(c.createdAt), desktopOnly: true },
        ]}
        empty={{ icon: Contact, title: "No customers yet", text: "Convert a lead to a customer, or add one here." }}
      />
      {adding && <CustomerDialog onClose={() => setAdding(false)} />}
    </>
  );
}

export function CustomerDialog({ customer, onClose }: { customer?: Customer; onClose: () => void }) {
  const router = useRouter();
  const save = useAction((body: Record<string, unknown>) => (customer ? api.patch<Customer>(`/customers/${customer.id}`, body) : api.post<Customer>("/customers", body)), {
    success: customer ? "Customer updated" : "Customer added",
    onDone: (saved) => {
      onClose();
      if (!customer) router.push(`/admin/customers/${saved.id}`);
    },
  });
  return (
    <Dialog title={customer ? "Edit customer" : "Add a customer"} onClose={onClose} wide>
      <form
        className="grid gap-5 sm:grid-cols-2"
        onSubmit={(e) => {
          e.preventDefault();
          const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
          save.run({ ...f, phone: f.phone.trim() || null, email: f.email.trim() || null });
        }}
      >
        <Input label="Name" name="name" defaultValue={customer?.name} required maxLength={120} errors={save.errors} />
        <Input label="Tax number (NTN)" name="taxNumber" defaultValue={customer?.taxNumber} maxLength={60} optional errors={save.errors} />
        <Input label="Phone" name="phone" type="tel" defaultValue={customer?.phone ?? ""} placeholder="03XX XXXXXXX" errors={save.errors} hint="A phone number or an email is needed." />
        <Input label="Email" name="email" type="email" defaultValue={customer?.email ?? ""} errors={save.errors} />
        <Input label="Address" name="address" defaultValue={customer?.address} maxLength={400} optional errors={save.errors} />
        <Input label="City" name="city" defaultValue={customer?.city} maxLength={80} optional errors={save.errors} />
        <Textarea label="Notes" name="notes" defaultValue={customer?.notes} maxLength={4000} optional className="sm:col-span-2" errors={save.errors} />
        <div className="space-y-5 sm:col-span-2">
          <FormError>{save.formError}</FormError>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" busy={save.busy}>
              {customer ? "Save changes" : "Add customer"}
            </Button>
          </div>
        </div>
      </form>
    </Dialog>
  );
}
