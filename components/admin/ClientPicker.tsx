"use client";

import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Search, UserPlus, X } from "lucide-react";
import { api, query, type FieldErrors } from "@/lib/admin/api";
import type { Customer, CustomerDetail, Installation, Lead, LeadDetail, Page } from "@/lib/admin/types";
import { useToast } from "./feedback";
import { Input } from "./form";
import { Button, Skeleton } from "./ui";

type Found = { type: "lead" | "customer"; id: string; name: string; detail: string };
/** Who the document is for, with the car, charger type and package they asked for. */
export type Client = Found & { asked: { vehicle: string } & Installation };
/** A customer typed straight into a new document. They are saved together with it. */
export type NewCustomer = Record<"name" | "phone" | "email" | "address" | "city", string>;
const NOBODY: NewCustomer = { name: "", phone: "", email: "", address: "", city: "" };

const toFound = (type: Found["type"], c: { id: string; name: string; phone: string | null; email: string | null; city: string }): Found => ({
  type,
  id: c.id,
  name: c.name,
  detail: [c.phone ?? c.email, c.city].filter(Boolean).join(", "),
});

async function getClient(type: Found["type"], id: string, signal?: AbortSignal): Promise<Client> {
  if (type === "lead") {
    const l = await api.get<LeadDetail>(`/leads/${id}`, signal);
    return { ...toFound(type, l), asked: { vehicle: l.vehicleLabel, chargerKw: l.chargerKw, packageKey: l.packageKey } };
  }
  const c = await api.get<CustomerDetail>(`/customers/${id}`, signal);
  const i = c.installation;
  return { ...toFound(type, c), asked: { vehicle: i?.vehicleLabel ?? "", chargerKw: i?.chargerKw ?? null, packageKey: i?.packageKey ?? null } };
}

/** The client named in a link such as /admin/quotations/new?leadId=... */
export const useClient = (type: Client["type"], id: string | null) =>
  useQuery({
    queryKey: ["client", type, id],
    enabled: !!id,
    queryFn: ({ signal }) => getClient(type, id!, signal),
  });

export default function ClientPicker({
  client,
  onChange,
  newCustomer,
  onNewCustomer,
  withLeads,
  error,
  errors,
}: {
  client: Client | null;
  onChange: (client: Client | null) => void;
  newCustomer: NewCustomer | null;
  onNewCustomer: (customer: NewCustomer | null) => void;
  withLeads: boolean;
  error?: string;
  errors: FieldErrors;
}) {
  const toast = useToast();
  const [opening, setOpening] = useState(false);
  const pick = async (f: Found) => {
    setOpening(true);
    try {
      onChange(await getClient(f.type, f.id));
    } catch (e) {
      toast((e as Error).message, "bad");
    }
    setOpening(false);
  };
  const [text, setText] = useState("");
  const [search, setSearch] = useState("");
  useEffect(() => {
    const timer = setTimeout(() => setSearch(text.trim()), 250);
    return () => clearTimeout(timer);
  }, [text]);

  const found = useQuery({
    queryKey: ["clients", search, withLeads],
    enabled: !client && !newCustomer,
    queryFn: async ({ signal }) => {
      const q = query({ search, pageSize: 5 });
      const [customers, leads] = await Promise.all([
        api.get<Page<Customer>>(`/customers${q}`, signal),
        withLeads ? api.get<Page<Lead>>(`/leads${q}`, signal) : null,
      ]);
      // A lead that already became a customer is listed once, as the customer.
      return [...customers.data.map((c) => toFound("customer", c)), ...(leads?.data ?? []).filter((l) => !l.customerId).map((l) => toFound("lead", l))];
    },
  });

  if (client) {
    return (
      <div className="flex items-center justify-between gap-3 rounded-2xl bg-mint p-4">
        <div className="min-w-0">
          <p className="truncate font-semibold">{client.name}</p>
          <p className="truncate text-sm text-muted">
            {client.type === "lead" ? "Lead" : "Customer"}
            {client.detail && `, ${client.detail}`}
          </p>
        </div>
        <Button small variant="outline" icon={X} onClick={() => onChange(null)}>
          Change
        </Button>
      </div>
    );
  }
  if (newCustomer) {
    const field = (key: keyof NewCustomer) => ({ name: `newCustomer.${key}`, value: newCustomer[key], errors, onChange: (e: React.ChangeEvent<HTMLInputElement>) => onNewCustomer({ ...newCustomer, [key]: e.target.value }) });
    return (
      <div className="grid gap-4 sm:grid-cols-2">
        <Input label="Name" maxLength={120} {...field("name")} />
        <Input label="Phone" type="tel" placeholder="03XX XXXXXXX" {...field("phone")} hint="A phone number or an email is needed." />
        <Input label="Email" type="email" optional {...field("email")} />
        <Input label="City" maxLength={80} optional {...field("city")} />
        <Input label="Address" maxLength={400} optional {...field("address")} className="sm:col-span-2" />
        <div className="sm:col-span-2">
          <Button small variant="outline" icon={Search} onClick={() => onNewCustomer(null)}>
            Choose an existing {withLeads ? "lead or customer" : "customer"}
          </Button>
        </div>
      </div>
    );
  }
  return (
    <div>
      <label className="relative block">
        <span className="sr-only">{withLeads ? "Find a lead or customer" : "Find a customer"}</span>
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
        <input
          type="search"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && e.preventDefault()}
          placeholder={withLeads ? "Find a lead or customer by name or phone" : "Find a customer by name or phone"}
          aria-invalid={!!error}
          className={`h-11 w-full rounded-xl border bg-white pl-10 pr-3.5 text-[15px] outline-none transition focus:border-lime focus:ring-4 focus:ring-lime/20 ${error ? "border-red-400" : "border-ink/15"}`}
        />
      </label>
      {error && <p className="mt-1.5 text-sm text-red-600">{error}</p>}
      <div className="mt-2">
        {found.isPending ? (
          <Skeleton className="h-24" />
        ) : found.error ? (
          <p className="p-3 text-sm text-red-700">{found.error.message}</p>
        ) : found.data.length ? (
          <ul>
            {found.data.map((c) => (
              <li key={c.type + c.id}>
                <button type="button" disabled={opening} onClick={() => void pick(c)} className="flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left hover:bg-mint disabled:opacity-55">
                  <span className="min-w-0">
                    <span className="block truncate font-medium">{c.name}</span>
                    <span className="block truncate text-sm text-muted">{c.detail}</span>
                  </span>
                  <span className="text-sm text-muted">{c.type === "lead" ? "Lead" : "Customer"}</span>
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="p-3 text-sm text-muted">Nobody found.</p>
        )}
      </div>
      <Button small variant="outline" icon={UserPlus} className="mt-3" onClick={() => onNewCustomer({ ...NOBODY, name: /\d/.test(text) ? "" : text.trim(), phone: /\d/.test(text) ? text.trim() : "" })}>
        New customer
      </Button>
    </div>
  );
}
