"use client";

import { api } from "@/lib/admin/api";
import { useAction, useSettings } from "@/lib/admin/hooks";
import type { Settings } from "@/lib/admin/types";
import { FormError, Input, Textarea } from "../form";
import { Button, Card, ErrorState, PageHeader, PageSkeleton } from "../ui";

export default function SettingsPage() {
  const { data, error, refetch } = useSettings();
  if (error && !data) return <ErrorState error={error} onRetry={() => void refetch()} />;
  if (!data) return <PageSkeleton />;
  return <SettingsForm settings={data} />;
}

function SettingsForm({ settings }: { settings: Settings }) {
  const save = useAction((body: Partial<Settings>) => api.patch<Settings>("/settings", body), { success: "Settings saved" });
  const { errors } = save;
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<keyof Settings, string>;
        save.run({ ...f, quotationValidDays: Number(f.quotationValidDays), invoiceDueDays: Number(f.invoiceDueDays) });
      }}
    >
      <PageHeader title="Settings" text="These details appear on every quotation and invoice you send.">
        <Button type="submit" busy={save.busy}>
          Save settings
        </Button>
      </PageHeader>
      <div className="grid items-start gap-5 xl:grid-cols-2">
        <Card title="Company">
          <div className="grid gap-5 sm:grid-cols-2">
            <Input label="Company name" name="name" defaultValue={settings.name} required errors={errors} />
            <Input label="Tax number (NTN / STRN)" name="taxNumber" defaultValue={settings.taxNumber} optional errors={errors} />
            <Input label="Phone" name="phone" defaultValue={settings.phone} optional errors={errors} />
            <Input label="Email" name="email" type="email" defaultValue={settings.email} optional errors={errors} />
            <Input label="Website" name="website" defaultValue={settings.website} optional errors={errors} className="sm:col-span-2" />
            <Textarea label="Address" name="address" defaultValue={settings.address} optional errors={errors} className="sm:col-span-2" />
          </div>
        </Card>
        <Card title="Payment details">
          <div className="grid gap-5 sm:grid-cols-2">
            <Input label="Account title" name="bankTitle" maxLength={120} defaultValue={settings.bankTitle} optional errors={errors} />
            <Input label="Bank" name="bankName" maxLength={120} defaultValue={settings.bankName} optional errors={errors} />
            <Input label="Account number or IBAN" name="bankAccount" maxLength={60} defaultValue={settings.bankAccount} optional errors={errors} className="sm:col-span-2" />
            <Textarea label="Other payment details" name="bankDetails" defaultValue={settings.bankDetails} optional errors={errors} className="sm:col-span-2" hint="Empty fields are left off the PDF." />
          </div>
          <Input label="Default tax %" name="defaultTaxPercent" inputMode="decimal" defaultValue={settings.defaultTaxPercent} required errors={errors} className="mt-5 max-w-48" hint="Only for Custom documents. Packages start without tax." />
        </Card>
        <Card title="Quotations">
          <Input label="Valid for (days)" name="quotationValidDays" type="number" min={1} max={365} defaultValue={settings.quotationValidDays} required errors={errors} className="max-w-48" />
          <Textarea label="Default terms" name="quotationTerms" rows={10} hint="One term per line. A package can have its own terms instead." defaultValue={settings.quotationTerms} optional errors={errors} className="mt-5" />
        </Card>
        <Card title="Site visits">
          <Input label="Price per visit (Rs.)" name="siteVisitPrice" inputMode="decimal" defaultValue={settings.siteVisitPrice.replace(/\.00$/, "")} required errors={errors} className="max-w-48" />
          <Textarea label="Terms" name="siteVisitTerms" rows={7} hint="One term per line. If you change the price, change it in the terms too." defaultValue={settings.siteVisitTerms} optional errors={errors} className="mt-5" />
        </Card>
        <Card title="Invoices">
          <Input label="Due after (days)" name="invoiceDueDays" type="number" min={0} max={365} defaultValue={settings.invoiceDueDays} required errors={errors} className="max-w-48" />
          <Textarea label="Default terms" name="invoiceTerms" rows={10} hint="For invoices made without a quotation. The others copy the quotation's terms." defaultValue={settings.invoiceTerms} optional errors={errors} className="mt-5" />
        </Card>
      </div>
      <div className="mt-5">
        <FormError>{save.formError}</FormError>
      </div>
    </form>
  );
}
