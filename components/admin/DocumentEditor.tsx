"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { Plus, Trash2 } from "lucide-react";
import { api } from "@/lib/admin/api";
import { addDays, money, today } from "@/lib/admin/format";
import { useAction, useMe } from "@/lib/admin/hooks";
import type { InvoiceDetail, LineItem, QuotationDetail, Settings, Totals } from "@/lib/admin/types";
import ClientPicker, { type Client } from "./ClientPicker";
import { FormError, Input, Textarea } from "./form";
import { Button, Card } from "./ui";

type Line = LineItem & { key: number };
type Preview = Totals & { lineTotals: string[] };

const KINDS = {
  quotation: { path: "/quotations", page: "/admin/quotations", dateField: "validUntil", dateLabel: "Valid until" },
  invoice: { path: "/invoices", page: "/admin/invoices", dateField: "dueDate", dateLabel: "Due date" },
} as const;

/** Creates or edits a quotation or an invoice. Totals always come from the API. */
export default function DocumentEditor({
  kind,
  settings,
  existing,
  initialClient = null,
}: {
  kind: keyof typeof KINDS;
  settings: Settings;
  existing?: QuotationDetail | InvoiceDetail;
  initialClient?: Client | null;
}) {
  const { path, page, dateField, dateLabel } = KINDS[kind];
  const router = useRouter();
  const { data: me } = useMe();
  const nextKey = useRef(existing?.items.length ?? 1);
  const blank = (key: number): Line => ({ key, description: "", quantity: "1", unitPrice: "", discountPercent: "", taxPercent: settings.defaultTaxPercent.replace(/\.?0+$/, "") || "0" });

  const [client, setClient] = useState<Client | null>(initialClient);
  const [lines, setLines] = useState<Line[]>(() =>
    existing ? existing.items.map(({ description, quantity, unitPrice, discountPercent, taxPercent }, key) => ({ key, description, quantity, unitPrice: unitPrice.replace(/\.00$/, ""), discountPercent, taxPercent })) : [blank(0)]
  );
  const items = lines.map((l) => ({ description: l.description, quantity: l.quantity, unitPrice: l.unitPrice, discountPercent: l.discountPercent || "0", taxPercent: l.taxPercent || "0" }));
  const totals = usePreview(items);

  const save = useAction(
    (body: Record<string, unknown>) => (existing ? api.patch<{ id: string }>(`${path}/${existing.id}`, body) : api.post<{ id: string }>(path, body)),
    { success: existing ? "Changes saved" : `${kind === "quotation" ? "Quotation" : "Invoice"} saved as a draft`, onDone: ({ id }) => router.push(`${page}/${id}`) }
  );
  const errors = save.errors;

  const changeLines = (change: (all: Line[]) => Line[]) => {
    if (save.formError) save.reset(); // old messages may no longer match the lines
    setLines(change);
  };
  const setLine = (key: number, change: Partial<LineItem>) => changeLines((all) => all.map((l) => (l.key === key ? { ...l, ...change } : l)));
  const defaultDate = existing
    ? "validUntil" in existing
      ? existing.validUntil
      : existing.dueDate
    : addDays(today(), kind === "quotation" ? settings.quotationValidDays : settings.invoiceDueDays);

  return (
    <form
      className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_22rem]"
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        save.run({
          ...(existing ? {} : client ? { [client.type === "lead" ? "leadId" : "customerId"]: client.id } : {}),
          items,
          [dateField]: f.get(dateField) || undefined,
          notes: f.get("notes"),
          terms: f.get("terms"),
        });
      }}
    >
      <div className="grid grid-cols-1 gap-5">
        <Card title={kind === "quotation" ? "Prepared for" : "Billed to"}>
          {existing ? (
            <div>
              <p className="font-semibold">{existing.clientName}</p>
              <p className="text-sm text-muted">{[existing.clientPhone, existing.clientEmail, existing.clientAddress].filter(Boolean).join(", ")}</p>
              <p className="mt-2 text-sm text-muted">Saving picks up the latest contact details from their record.</p>
            </div>
          ) : (
            <ClientPicker client={client} onChange={setClient} withLeads={kind === "quotation" && me?.role !== "accounts"} error={errors.client ?? errors.customerId} />
          )}
        </Card>

        <Card title="Items">
          <ol className="space-y-6">
            {lines.map((line, i) => (
              <li key={line.key} className="grid grid-cols-2 gap-3 border-b border-ink/8 pb-6 last:border-0 last:pb-0 sm:grid-cols-[1fr_1.4fr_1fr_1fr_auto] sm:items-start">
                <Input
                  label="Description"
                  name={`items.${i}.description`}
                  value={line.description}
                  onChange={(e) => setLine(line.key, { description: e.target.value })}
                  maxLength={500}
                  errors={errors}
                  className="col-span-2 sm:col-span-5"
                />
                <Input label="Quantity" name={`items.${i}.quantity`} inputMode="decimal" value={line.quantity} onChange={(e) => setLine(line.key, { quantity: e.target.value })} errors={errors} />
                <Input label="Unit price (Rs.)" name={`items.${i}.unitPrice`} inputMode="decimal" value={line.unitPrice} onChange={(e) => setLine(line.key, { unitPrice: e.target.value })} errors={errors} />
                <Input label="Discount %" name={`items.${i}.discountPercent`} inputMode="decimal" placeholder="0" value={line.discountPercent} onChange={(e) => setLine(line.key, { discountPercent: e.target.value })} errors={errors} />
                <Input label="Tax %" name={`items.${i}.taxPercent`} inputMode="decimal" placeholder="0" value={line.taxPercent} onChange={(e) => setLine(line.key, { taxPercent: e.target.value })} errors={errors} />
                <div className="col-span-2 flex items-center justify-between gap-3 sm:col-span-1 sm:min-w-32 sm:flex-col sm:items-end sm:justify-start">
                  <span className="text-sm text-muted sm:mb-1">Amount</span>
                  <span className="font-semibold tabular-nums sm:py-1.5">{totals?.lineTotals[i] ? money(totals.lineTotals[i]) : "–"}</span>
                  {lines.length > 1 && (
                    <button type="button" onClick={() => changeLines((all) => all.filter((l) => l.key !== line.key))} className="inline-flex items-center gap-1.5 text-sm font-medium text-red-700 hover:underline">
                      <Trash2 className="h-4 w-4" /> Remove
                    </button>
                  )}
                </div>
              </li>
            ))}
          </ol>
          <Button variant="outline" icon={Plus} className="mt-6" disabled={lines.length >= 100} onClick={() => setLines((all) => [...all, blank(nextKey.current++)])}>
            Add item
          </Button>
        </Card>

        <Card title="Notes and terms">
          <div className="space-y-5">
            <Textarea label="Notes" name="notes" defaultValue={existing?.notes} maxLength={2000} optional errors={errors} hint="Shown on the PDF." />
            <Textarea
              label="Terms"
              name="terms"
              rows={5}
              defaultValue={existing ? existing.terms : kind === "quotation" ? settings.quotationTerms : settings.invoiceTerms}
              maxLength={4000}
              optional
              errors={errors}
              hint="Starts from the terms in Settings."
            />
          </div>
        </Card>
      </div>

      <div className="xl:sticky xl:top-8">
        <Card title="Summary">
          <Input label={dateLabel} name={dateField} type="date" min={today()} defaultValue={defaultDate} errors={errors} />
          <TotalRows totals={totals} className="mt-6" />
          <div className="mt-6 space-y-4">
            <FormError>{errors.items ?? save.formError}</FormError>
            <Button type="submit" className="w-full" busy={save.busy}>
              {existing ? "Save changes" : "Save draft"}
            </Button>
            <Button variant="outline" className="w-full" onClick={() => router.push(existing ? `${page}/${existing.id}` : page)}>
              Cancel
            </Button>
          </div>
        </Card>
      </div>
    </form>
  );
}

/** Asks the API for totals shortly after typing stops. */
function usePreview(items: LineItem[]) {
  const wanted = JSON.stringify(items.map((i) => ({ ...i, description: "-" })));
  const [settled, setSettled] = useState(wanted);
  useEffect(() => {
    const timer = setTimeout(() => setSettled(wanted), 300);
    return () => clearTimeout(timer);
  }, [wanted]);
  const ready = (JSON.parse(settled) as LineItem[]).every((i) => i.quantity.trim() && i.unitPrice.trim());
  const preview = useQuery({
    queryKey: ["preview", settled],
    enabled: ready,
    queryFn: () => api.post<Preview>("/quotations/preview", { items: JSON.parse(settled) }),
    placeholderData: keepPreviousData,
    retry: false,
  });
  return ready && !preview.error ? preview.data : undefined;
}

export function TotalRows({ totals, className = "", children }: { totals?: Totals; className?: string; children?: React.ReactNode }) {
  const row = (label: string, value: string, strong = false) => (
    <div className={`flex items-baseline justify-between gap-4 ${strong ? "border-t border-ink/10 pt-3 text-xl font-semibold" : ""}`}>
      <dt className={strong ? "" : "text-muted"}>{label}</dt>
      <dd className="tabular-nums">{value}</dd>
    </div>
  );
  return (
    <dl className={`space-y-2.5 ${className}`} aria-live="polite">
      {row("Subtotal", totals ? money(totals.subtotal) : "–")}
      {row("Discount", totals ? money(totals.discountTotal) : "–")}
      {row("Tax", totals ? money(totals.taxTotal) : "–")}
      {row("Total", totals ? money(totals.total) : "–", true)}
      {children}
    </dl>
  );
}
