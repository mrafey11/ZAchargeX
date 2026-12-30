"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { ChevronLeft, ChevronRight, Search, SlidersHorizontal, type LucideIcon } from "lucide-react";
import { api, query } from "@/lib/admin/api";
import type { Page } from "@/lib/admin/types";
import { Button, EmptyState, ErrorState, Skeleton } from "./ui";

/** Filters live in the URL, so lists can be bookmarked, shared and survive the back button. */
export function useFilters() {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const get = (key: string) => params.get(key) ?? "";
  const set = (changes: Record<string, string>) => {
    const next = new URLSearchParams(window.location.search);
    if (!("page" in changes)) next.delete("page");
    for (const [k, v] of Object.entries(changes)) {
      if (v) next.set(k, v);
      else next.delete(k);
    }
    const s = next.toString();
    router.replace(s ? `${pathname}?${s}` : pathname, { scroll: false });
  };
  return { get, set, all: Object.fromEntries(params.entries()) };
}

export function usePage<T>(path: string, filters: Record<string, string>) {
  return useQuery({
    queryKey: [path, filters],
    queryFn: ({ signal }) => api.get<Page<T>>(`${path}${query(filters)}`, signal),
    placeholderData: keepPreviousData,
  });
}

export function Filters({ children, placeholder }: { children?: React.ReactNode; placeholder: string }) {
  const { get, set } = useFilters();
  const applied = get("search");
  const [text, setText] = useState(applied);
  const [open, setOpen] = useState(false);
  const { all } = useFilters();
  const active = Object.keys(all).filter((k) => k !== "page" && k !== "search").length;

  // Follow the URL when it changes some other way: "Clear filters", a menu link or the back button.
  const [seen, setSeen] = useState(applied);
  const [sent, setSent] = useState(applied);
  if (applied !== seen) {
    setSeen(applied);
    if (applied !== sent) {
      setSent(applied);
      setText(applied);
    }
  }

  // Search a moment after typing stops.
  useEffect(() => {
    if (text.trim() === applied) return;
    const timer = setTimeout(() => {
      setSent(text.trim());
      set({ search: text.trim() });
    }, 300);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only typing should restart the timer
  }, [text]);

  return (
    <div className="mb-4 flex flex-wrap items-center gap-2">
      <label className="relative min-w-0 flex-1 md:min-w-72 md:max-w-sm">
        <span className="sr-only">Search</span>
        <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
        <input
          type="search"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={placeholder}
          className="h-11 w-full rounded-full border border-ink/10 bg-white pl-11 pr-4 text-[15px] outline-none transition placeholder:text-ink/45 focus:border-lime focus:ring-4 focus:ring-lime/20"
        />
      </label>
      {children && (
        <>
          {/* On phones the filters stay folded away until asked for. */}
          <Button variant={active ? "primary" : "outline"} icon={SlidersHorizontal} aria-expanded={open} onClick={() => setOpen((o) => !o)} className="md:hidden">
            Filters{active ? ` (${active})` : ""}
          </Button>
          <div className={`${open ? "flex" : "hidden"} w-full flex-wrap gap-2 md:contents`}>{children}</div>
        </>
      )}
    </div>
  );
}

export function FilterSelect({ name, label, options }: { name: string; label: string; options: { value: string; label: string }[] }) {
  const { get, set } = useFilters();
  const value = get(name);
  return (
    <select
      aria-label={label}
      value={value}
      onChange={(e) => set({ [name]: e.target.value })}
      className={`h-11 max-w-full text-ellipsis rounded-full border bg-white px-4 md:max-w-52 text-sm font-medium outline-none transition focus:border-lime focus:ring-4 focus:ring-lime/20 ${value ? "border-lime" : "border-ink/10"}`}
    >
      <option value="">{label}</option>
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
  );
}

export function FilterDate({ name, label }: { name: string; label: string }) {
  const { get, set } = useFilters();
  return (
    <label className="flex h-11 items-center gap-2 rounded-full border border-ink/10 bg-white px-4 text-sm font-medium focus-within:border-lime focus-within:ring-4 focus-within:ring-lime/20">
      <span className="text-muted">{label}</span>
      <input type="date" value={get(name)} onChange={(e) => set({ [name]: e.target.value })} className="bg-transparent outline-none" />
    </label>
  );
}

export type Column<T> = {
  label: string;
  cell: (row: T) => React.ReactNode;
  align?: "right";
  /** Leave out of the stacked cards on phones. */
  desktopOnly?: boolean;
};

const WIDE = "(min-width: 768px)";
const useWide = () =>
  useSyncExternalStore(
    (changed) => {
      const media = window.matchMedia(WIDE);
      media.addEventListener("change", changed);
      return () => media.removeEventListener("change", changed);
    },
    () => window.matchMedia(WIDE).matches,
    () => true
  );

/** A table on wide screens and stacked cards on phones. The first column is the row's title. */
export function DataList<T extends { id: string | number }>({
  result,
  columns,
  href,
  onOpen,
  empty,
}: {
  result: ReturnType<typeof usePage<T>>;
  columns: Column<T>[];
  href?: (row: T) => string;
  onOpen?: (row: T) => void;
  empty: { icon: LucideIcon; title: string; text?: string; action?: React.ReactNode };
}) {
  const { set, all } = useFilters();
  const wide = useWide();
  const { data: page, error, isPlaceholderData, refetch } = result;
  const filtered = Object.keys(all).some((k) => k !== "page");
  const [first, ...rest] = columns;

  if (error && !page) return <div className="rounded-3xl bg-white ring-1 ring-ink/5"><ErrorState error={error} onRetry={() => void refetch()} /></div>;
  if (!page) {
    return (
      <div role="status" aria-label="Loading" className="space-y-3 rounded-3xl bg-white p-5 ring-1 ring-ink/5">
        {Array.from({ length: 6 }, (_, i) => (
          <Skeleton key={i} className="h-12" />
        ))}
      </div>
    );
  }
  if (!page.data.length) {
    return (
      <div className="rounded-3xl bg-white ring-1 ring-ink/5">
        {filtered ? (
          <EmptyState icon={Search} title="Nothing matches" text="Try a different search or remove a filter.">
            <Button variant="outline" onClick={() => set(Object.fromEntries(Object.keys(all).map((k) => [k, ""])))}>
              Clear filters
            </Button>
          </EmptyState>
        ) : (
            <EmptyState icon={empty.icon} title={empty.title} text={empty.text}>
              {empty.action}
            </EmptyState>
        )}
      </div>
    );
  }

  const title = (row: T) => {
    const className = "font-semibold text-ink after:absolute after:inset-0 hover:text-leaf";
    if (href) return <Link href={href(row)} className={className}>{first.cell(row)}</Link>;
    if (onOpen) return <button type="button" onClick={() => onOpen(row)} className={`${className} text-left`}>{first.cell(row)}</button>;
    return <span className="font-semibold">{first.cell(row)}</span>;
  };
  const clickable = href || onOpen ? "hover:bg-mint/70" : "";
  const pages = Math.max(1, Math.ceil(page.total / page.pageSize));

  return (
    <div className={`transition-opacity ${isPlaceholderData ? "opacity-60" : ""}`}>
      <div className="overflow-hidden rounded-3xl bg-white ring-1 ring-ink/5">
        {wide ? (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-[15px]">
            <thead>
              <tr className="border-b border-ink/10 text-sm text-muted">
                {columns.map((c) => (
                  <th key={c.label} scope="col" className={`whitespace-nowrap px-5 py-3.5 font-medium ${c.align === "right" ? "text-right" : ""}`}>
                    {c.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {page.data.map((row) => (
                <tr key={row.id} className={`relative border-b border-ink/5 transition-colors last:border-0 ${clickable}`}>
                  <td className="px-5 py-4">{title(row)}</td>
                  {rest.map((c) => (
                    <td key={c.label} className={`px-5 py-4 ${c.align === "right" ? "text-right tabular-nums" : ""}`}>
                      {c.cell(row)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        ) : (
        <ul className="divide-y divide-ink/8">
          {page.data.map((row) => (
            <li key={row.id} className={`relative p-5 ${clickable}`}>
              <div className="text-base">{title(row)}</div>
              <dl className="mt-3 space-y-2 text-sm">
                {rest
                  .filter((c) => !c.desktopOnly)
                  .map((c) => (
                    <div key={c.label} className="flex items-start justify-between gap-4">
                      <dt className="shrink-0 text-muted">{c.label}</dt>
                      <dd className="min-w-0 break-words text-right font-medium">{c.cell(row)}</dd>
                    </div>
                  ))}
              </dl>
            </li>
          ))}
        </ul>
        )}
      </div>

      <div className="mt-4 flex items-center justify-between gap-4 text-sm text-muted">
        <p>
          {(page.page - 1) * page.pageSize + 1}–{(page.page - 1) * page.pageSize + page.data.length} of {page.total}
        </p>
        {pages > 1 && (
          <div className="flex items-center gap-1">
            <Button small variant="ghost" icon={ChevronLeft} disabled={page.page <= 1} onClick={() => set({ page: String(page.page - 1) })}>
              Previous
            </Button>
            <Button small variant="ghost" disabled={page.page >= pages} onClick={() => set({ page: String(page.page + 1) })}>
              Next <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
