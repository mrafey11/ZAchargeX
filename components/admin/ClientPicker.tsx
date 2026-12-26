"use client";

import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Search, X } from "lucide-react";
import { api, query } from "@/lib/admin/api";
import type { Customer, Lead, Page } from "@/lib/admin/types";
import { Button, Skeleton } from "./ui";

export type Client = { type: "lead" | "customer"; id: string; name: string; detail: string };

const toClient = (type: Client["type"], c: { id: string; name: string; phone: string | null; email: string | null; city: string }): Client => ({
  type,
  id: c.id,
  name: c.name,
  detail: [c.phone ?? c.email, c.city].filter(Boolean).join(", "),
});

/** The client named in a link such as /admin/quotations/new?leadId=... */
export const useClient = (type: Client["type"], id: string | null) =>
  useQuery({
    queryKey: ["client", type, id],
    enabled: !!id,
    queryFn: async ({ signal }) => toClient(type, await api.get<Customer>(`/${type}s/${id}`, signal)),
  });

export default function ClientPicker({ client, onChange, withLeads, error }: { client: Client | null; onChange: (client: Client | null) => void; withLeads: boolean; error?: string }) {
  const [text, setText] = useState("");
  const [search, setSearch] = useState("");
  useEffect(() => {
    const timer = setTimeout(() => setSearch(text.trim()), 250);
    return () => clearTimeout(timer);
  }, [text]);

  const found = useQuery({
    queryKey: ["clients", search, withLeads],
    enabled: !client,
    queryFn: async ({ signal }) => {
      const q = query({ search, pageSize: 5 });
      const [customers, leads] = await Promise.all([
        api.get<Page<Customer>>(`/customers${q}`, signal),
        withLeads ? api.get<Page<Lead>>(`/leads${q}`, signal) : null,
      ]);
      // A lead that already became a customer is listed once, as the customer.
      return [...customers.data.map((c) => toClient("customer", c)), ...(leads?.data ?? []).filter((l) => !l.customerId).map((l) => toClient("lead", l))];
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
                <button type="button" onClick={() => onChange(c)} className="flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left hover:bg-mint">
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
          <p className="p-3 text-sm text-muted">Nobody found. Add the customer first, then come back.</p>
        )}
      </div>
    </div>
  );
}
