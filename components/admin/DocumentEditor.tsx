"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { Plus, Trash2, TriangleAlert } from "lucide-react";
import { api, query, type FieldErrors } from "@/lib/admin/api";
import { addDays, money, today } from "@/lib/admin/format";
import { useAction, useCars, useMe, usePackages } from "@/lib/admin/hooks";
import { chargerLabel, EARTHING_CHECKS, packageLabel } from "@/lib/admin/labels";
import type { EarthingCheck, InvoiceDetail, LineItem, PackageContent, PackageFill, QuotationDetail, Settings, Totals } from "@/lib/admin/types";
import { NOT_SURE } from "@/lib/booking";
import ClientPicker, { useClient, type Client, type NewCustomer } from "./ClientPicker";
import { ConfirmDialog } from "./feedback";
import { Check, FormError, Input, Textarea } from "./form";
import PackageContentEditor from "./PackageContentEditor";
import PackagePicker, { type Choice } from "./PackagePicker";
import { Button, Card, Skeleton } from "./ui";

type Line = LineItem & { key: number };
type Preview = Totals & { lineTotals?: string[] };

const KINDS = {
  quotation: { path: "/quotations", page: "/admin/quotations", dateField: "validUntil", dateLabel: "Valid until", terms: "quotationTerms" },
  invoice: { path: "/invoices", page: "/admin/invoices", dateField: "dueDate", dateLabel: "Due date", terms: "invoiceTerms" },
} as const;

/** Drafts from before site visits had their own quotation may still hold one. It is taken out here. */
const packageOf = (d: QuotationDetail | InvoiceDetail): PackageContent | null =>
  d.packageKey && d.groups && d.chargerKw
    ? { packageKey: d.packageKey, chargerKw: d.chargerKw, jobDescription: d.jobDescription, groups: d.groups.filter((g) => g.key !== "visit"), discountType: d.discountType, discountValue: d.discountValue, taxPercent: d.taxPercent }
    : null;

/** Creates or edits a quotation or an invoice. A package fills it in, and totals always come from the API. */
export default function DocumentEditor({
  kind,
  settings,
  existing,
  siteVisit = existing?.kind === "site_visit",
  initialClient = null,
}: {
  kind: keyof typeof KINDS;
  settings: Settings;
  existing?: QuotationDetail | InvoiceDetail;
  /** A document for site visits only: a number of visits at the price in Settings. */
  siteVisit?: boolean;
  initialClient?: Client | null;
}) {
  const { path, page, dateField, dateLabel, terms: termsField } = KINDS[kind];
  const visitPrice = settings.siteVisitPrice;
  const router = useRouter();
  const { data: me } = useMe();
  const { data: catalog } = usePackages();
  const cars = useCars();
  const nextKey = useRef(existing?.items.length ?? 1);
  const blank = (key: number): Line => ({ key, description: "", quantity: "1", unitPrice: "", discountPercent: "", taxPercent: settings.defaultTaxPercent.replace(/\.?0+$/, "") || "0" });

  const [client, setClient] = useState<Client | null>(initialClient);
  const [newCustomer, setNewCustomer] = useState<NewCustomer | null>(null);
  const [vehicle, setVehicle] = useState(existing?.vehicle ?? initialClient?.asked.vehicle ?? "");
  const [date, setDate] = useState(
    existing ? ("validUntil" in existing ? existing.validUntil : existing.dueDate) : addDays(today(), kind === "quotation" ? settings.quotationValidDays : settings.invoiceDueDays)
  );
  const [terms, setTerms] = useState(existing ? existing.terms : settings[siteVisit ? "siteVisitTerms" : termsField]);
  const [visits, setVisits] = useState(siteVisit && existing ? existing.items[0].quantity : "1");
  const [showQuantities, setShowQuantities] = useState(existing?.showQuantities ?? false);
  const [earthing, setEarthing] = useState<EarthingCheck | null>(existing && "earthingCheck" in existing ? existing.earthingCheck : null);

  // Site visits, a package's content, or the staff's own lines. Null until one is chosen.
  const [mode, setMode] = useState<"site_visit" | "package" | "custom" | null>(siteVisit ? "site_visit" : existing ? (packageOf(existing) ? "package" : "custom") : null);
  const [content, setContent] = useState<PackageContent | null>(existing ? packageOf(existing) : null);
  const [lines, setLines] = useState<Line[]>(() =>
    existing?.items.length ? existing.items.map(({ description, quantity, unitPrice, discountPercent, taxPercent }, key) => ({ key, description, quantity, unitPrice: unitPrice.replace(/\.00$/, ""), discountPercent, taxPercent })) : [blank(0)]
  );
  /** Content that would be lost by choosing another package. A saved draft may hold earlier edits, so it always counts. */
  const [edited, setEdited] = useState(!!existing);
  const [dateEdited, setDateEdited] = useState(!!existing);
  const [waiting, setWaiting] = useState<Choice | null>(null); // asks before replacing
  const [notice, setNotice] = useState(existing?.groups?.some((g) => g.key === "visit") ? "Site visits are quoted separately now, so the site visit was taken out of this draft. Save to keep that change." : undefined);
  const [filling, setFilling] = useState(false);
  const latest = useRef(0);

  const items = lines.map((l) => ({ description: l.description, quantity: l.quantity, unitPrice: l.unitPrice, discountPercent: l.discountPercent || "0", taxPercent: l.taxPercent || "0" }));
  const pack = content && { ...content, discountValue: content.discountValue || "0", taxPercent: content.taxPercent || "0" };
  const totals = usePreview(
    mode === "package" ? pack : null,
    mode === "custom" ? items : siteVisit ? [{ description: "Site visit", quantity: /^[1-9]\d*$/.test(visits) ? visits : "", unitPrice: visitPrice, discountPercent: "0", taxPercent: "0" }] : null
  );

  const save = useAction(
    (body: Record<string, unknown>) => (existing ? api.patch<{ id: string }>(`${path}/${existing.id}`, body) : api.post<{ id: string }>(path, body)),
    { success: existing ? "Changes saved" : `${kind === "quotation" ? "Quotation" : "Invoice"} saved as a draft`, onDone: ({ id }) => router.push(`${page}/${id}`) }
  );
  const errors: FieldErrors = Object.fromEntries(Object.entries(save.errors).map(([k, v]) => [k.replace(/^package\./, ""), v]));

  /** After any change to the content, old messages may no longer match it. */
  const touch = () => {
    setEdited(true);
    if (save.formError) save.reset();
  };
  const changeLines = (change: (all: Line[]) => Line[]) => {
    touch();
    setLines(change);
  };
  const setLine = (key: number, change: Partial<LineItem>) => changeLines((all) => all.map((l) => (l.key === key ? { ...l, ...change } : l)));

  /** Replaces the package content only: never the customer, car, notes or a date that is already there. */
  const replace = async (choice: Choice) => {
    const run = ++latest.current;
    setNotice(undefined);
    save.reset();
    if (choice.packageKey === "custom") {
      setMode("custom");
      setContent(null);
      setLines([blank(nextKey.current++)]);
      setTerms(settings[termsField]);
      setEdited(false);
      return;
    }
    setFilling(true);
    try {
      const fill = await api.get<PackageFill>(`/packages/fill${query({ packageKey: choice.packageKey, chargerKw: choice.chargerKw })}`);
      if (run !== latest.current) return;
      const { packageKey, chargerKw, jobDescription, groups, discountType, discountValue, taxPercent } = fill;
      setContent({ packageKey, chargerKw, jobDescription, groups, discountType, discountValue, taxPercent });
      setMode("package");
      setTerms(fill[termsField]);
      if (mode === null && !dateEdited) setDate(fill[dateField]);
      setEdited(false);
    } catch (e) {
      if (run === latest.current) setNotice(`${(e as Error & { errors?: FieldErrors }).errors?.packageKey ?? (e as Error).message} You can use Custom instead.`);
    } finally {
      if (run === latest.current) setFilling(false);
    }
  };
  const choose = (choice: Choice) => {
    if (edited && mode) setWaiting(choice);
    else void replace(choice);
  };

  /** A lead or booking that already names a package fills the document straight away. */
  const fillFrom = (c: Client) => {
    const { chargerKw, packageKey } = c.asked;
    if (chargerKw && packageKey && packageKey !== NOT_SURE.key) void replace({ chargerKw, packageKey });
  };
  const chooseClient = (c: Client | null) => {
    setClient(c);
    if (!c) return;
    if (c.asked.vehicle && (!vehicle || vehicle === client?.asked.vehicle)) setVehicle(c.asked.vehicle);
    if (mode === null) fillFrom(c);
  };
  const started = useRef(false);
  useEffect(() => {
    if (started.current || !initialClient || existing || siteVisit) return;
    started.current = true;
    fillFrom(initialClient);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only when the editor opens
  }, []);

  // What the customer asked for. Accounts staff can't open leads, so they see the customer's record instead.
  const leadId = existing && "leadId" in existing && me && me.role !== "accounts" ? existing.leadId : null;
  const linked = useClient(leadId ? "lead" : "customer", existing && me ? (leadId ?? existing.customerId) : null);
  const asked = (existing ? linked.data : client)?.asked;
  const differs =
    mode === "package" && content && asked
      ? (asked.packageKey && asked.packageKey !== NOT_SURE.key && asked.packageKey !== content.packageKey) || (asked.chargerKw && asked.chargerKw !== content.chargerKw)
      : false;

  const needsEarthing = kind === "quotation" && mode === "package" && !content?.groups.some((g) => g.key === "earthing" && g.selected);

  return (
    <>
      <form
        className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_22rem]"
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          const f = new FormData(e.currentTarget);
          save.run({
            ...(existing ? {} : client ? { [client.type === "lead" ? "leadId" : "customerId"]: client.id } : newCustomer ? { newCustomer } : {}),
            ...(siteVisit ? { siteVisit: { visits: Number(visits) } } : mode === "package" ? { package: pack } : { items }),
            vehicle,
            showQuantities,
            [dateField]: date || undefined,
            notes: f.get("notes"),
            terms,
            ...(kind === "quotation" ? { earthingCheck: needsEarthing ? earthing : null } : {}),
          });
        }}
      >
        <div className="grid grid-cols-1 gap-5">
          <Card title={kind === "quotation" ? "Prepared for" : "Billed to"}>
            {existing ? (
              <div>
                <p className="font-semibold">{existing.clientName}</p>
                <p className="text-sm text-muted">{[existing.clientPhone, existing.clientEmail, existing.clientAddress, existing.clientCity].filter(Boolean).join(", ")}</p>
                <p className="mt-2 text-sm text-muted">Saving picks up the latest contact details from their record.</p>
              </div>
            ) : (
              <ClientPicker
                client={client}
                onChange={chooseClient}
                newCustomer={newCustomer}
                onNewCustomer={setNewCustomer}
                withLeads={kind === "quotation" && me?.role !== "accounts"}
                error={errors.client ?? errors.customerId}
                errors={errors}
              />
            )}
            <Input label="Car" name="vehicle" list="document-cars" value={vehicle} onChange={(e) => setVehicle(e.target.value)} maxLength={100} optional errors={errors} className="mt-5 sm:max-w-sm" />
            <datalist id="document-cars">
              {cars.data?.flatMap((g) => g.vehicles).map((v) => (
                <option key={v} value={v} />
              ))}
            </datalist>
          </Card>

          {siteVisit && (
            <Card title="Site visits">
              <div className="flex flex-wrap items-end gap-x-6 gap-y-3">
                <Input label="Number of visits" name="siteVisit.visits" type="number" min={1} max={50} value={visits} onChange={(e) => setVisits(e.target.value)} errors={errors} className="w-40" />
                <p className="pb-2.5 text-muted">
                  × {money(visitPrice)} per visit{totals && <span className="font-semibold text-ink"> = {money(totals.total)}</span>}
                </p>
              </div>
              <p className="mt-4 text-sm text-muted">Installation, material and earthing are quoted separately, on a package quotation. An admin can change the price per visit in Settings.</p>
            </Card>
          )}
          {!siteVisit && <Card title="Package">
            <PackagePicker
              key={client?.id}
              forDocument
              value={{ chargerKw: content?.chargerKw ?? null, packageKey: mode === "custom" ? "custom" : (content?.packageKey ?? null) }}
              asked={asked}
              onChange={choose}
              errors={errors}
            />
            {asked?.packageKey === NOT_SURE.key && <p className="mt-4 text-sm text-muted">The customer wasn&apos;t sure and asked for advice.</p>}
            {differs && asked && (
              <p className="mt-4 flex items-start gap-2.5 rounded-2xl bg-amber-100 px-4 py-3 text-sm font-medium text-amber-900">
                <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" />
                This differs from what the customer asked for: {packageLabel(asked.packageKey, catalog?.packages)}, {chargerLabel(asked.chargerKw)}.
              </p>
            )}
            {notice && <p className="mt-4 rounded-2xl bg-amber-100 px-4 py-3 text-sm font-medium text-amber-900">{notice}</p>}
          </Card>}

          {filling && mode === null && <Skeleton className="h-80 rounded-3xl" />}
          {mode === "package" && content && (
            <PackageContentEditor
              content={content}
              errors={errors}
              onChange={(change) => {
                touch();
                setContent((c) => c && { ...c, ...change });
              }}
            />
          )}
          {mode === "custom" && (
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
                      <span className="font-semibold tabular-nums sm:py-1.5">{totals?.lineTotals?.[i] ? money(totals.lineTotals[i]) : "–"}</span>
                      {lines.length > 1 && (
                        <button type="button" onClick={() => changeLines((all) => all.filter((l) => l.key !== line.key))} className="inline-flex items-center gap-1.5 text-sm font-medium text-red-700 hover:underline">
                          <Trash2 className="h-4 w-4" /> Remove
                        </button>
                      )}
                    </div>
                  </li>
                ))}
              </ol>
              <Button variant="outline" icon={Plus} className="mt-6" disabled={lines.length >= 100} onClick={() => changeLines((all) => [...all, blank(nextKey.current++)])}>
                Add item
              </Button>
            </Card>
          )}

          <Card title="Notes and terms">
            <div className="space-y-5">
              <Textarea label="Notes" name="notes" defaultValue={existing?.notes} maxLength={2000} optional errors={errors} hint="Shown on the PDF." />
              <Textarea
                label="Terms"
                name="terms"
                rows={9}
                value={terms}
                onChange={(e) => {
                  touch();
                  setTerms(e.target.value);
                }}
                maxLength={4000}
                optional
                errors={errors}
                hint="One term per line. They are numbered on the PDF."
              />
            </div>
          </Card>
        </div>

        <div className="xl:sticky xl:top-8">
          <Card title="Summary">
            <Input
              label={dateLabel}
              name={dateField}
              type="date"
              min={today()}
              value={date}
              onChange={(e) => {
                setDateEdited(true);
                setDate(e.target.value);
              }}
              errors={errors}
            />
            {mode === "package" && <Check label="Show quantities on the PDF" checked={showQuantities} onChange={(e) => setShowQuantities(e.target.checked)} className="mt-5" />}
            {needsEarthing && (
              <fieldset className="mt-5" data-field="earthingCheck">
                <legend className="text-sm font-medium text-ink/75">Earthing isn&apos;t included. Before sending, choose one:</legend>
                {Object.entries(EARTHING_CHECKS).map(([value, label]) => (
                  <label key={value} className="mt-2.5 flex items-center gap-3 font-medium">
                    <input type="radio" name="earthing" className="h-5 w-5 accent-leaf" checked={earthing === value} onChange={() => setEarthing(value as EarthingCheck)} />
                    {label}
                  </label>
                ))}
              </fieldset>
            )}
            <TotalRows totals={totals} className="mt-6" />
            <div className="mt-6 space-y-4">
              <FormError>{errors.items ?? save.formError}</FormError>
              {!mode && <p className="text-sm text-muted">Select a package or Custom to continue.</p>}
              <Button type="submit" className="w-full" busy={save.busy} disabled={!mode || filling}>
                {existing ? "Save changes" : "Save draft"}
              </Button>
              <Button variant="outline" className="w-full" onClick={() => router.push(existing ? `${page}/${existing.id}` : page)}>
                Cancel
              </Button>
            </div>
          </Card>
        </div>
      </form>

      {waiting && (
        <ConfirmDialog
          title="Change the package?"
          text="This will replace the current items and prices. Continue?"
          action="Continue"
          back="Cancel"
          busy={false}
          onConfirm={() => {
            setWaiting(null);
            void replace(waiting);
          }}
          onClose={() => setWaiting(null)}
        />
      )}
    </>
  );
}

/** Asks the API for totals shortly after typing stops. */
function usePreview(pack: PackageContent | null, items: LineItem[] | null) {
  const wanted = JSON.stringify(
    pack
      ? // Only what the total depends on, so typing in a description doesn't ask again.
        { package: { ...pack, jobDescription: "", groups: pack.groups.filter((g) => g.selected).map((g) => ({ ...g, title: "Group", sections: [] })) } }
      : { items: (items ?? []).map((i) => ({ ...i, description: "-" })) }
  );
  const [settled, setSettled] = useState(wanted);
  useEffect(() => {
    const timer = setTimeout(() => setSettled(wanted), 250);
    return () => clearTimeout(timer);
  }, [wanted]);
  const body = JSON.parse(settled) as { package?: PackageContent; items?: LineItem[] };
  const ready = body.package ? body.package.groups.length > 0 && body.package.groups.every((g) => g.price.trim()) : !!body.items?.length && body.items.every((i) => i.quantity.trim() && i.unitPrice.trim());
  const preview = useQuery({
    queryKey: ["preview", settled],
    enabled: ready,
    queryFn: () => api.post<Preview>("/quotations/preview", body),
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
