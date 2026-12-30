"use client";

import Link from "next/link";
import { dateOf, day, money } from "@/lib/admin/format";
import { documentLabel } from "@/lib/admin/labels";
import type { LinkedDocument } from "@/lib/admin/types";
import { Badge } from "./ui";

/** A short list of rows that link to other records, used in the side panels of detail pages. */
export function LinkedRows<T extends { id: string }>({ rows, href, main, sub, end }: { rows: T[]; href: (row: T) => string; main: (row: T) => React.ReactNode; sub?: (row: T) => React.ReactNode; end?: (row: T) => React.ReactNode }) {
  return (
    <ul className="-mx-2 -my-1">
      {rows.map((row) => (
        <li key={row.id}>
          <Link href={href(row)} className="flex items-center justify-between gap-3 rounded-xl px-2 py-2.5 hover:bg-mint">
            <span className="min-w-0">
              <span className="block truncate font-semibold">{main(row)}</span>
              {sub && <span className="block truncate text-sm text-muted">{sub(row)}</span>}
            </span>
            {end?.(row)}
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** Package and site visit documents together, each named by what it is for. */
export const LinkedDocuments = ({ rows, base }: { rows: LinkedDocument[]; base: "/admin/quotations" | "/admin/invoices" }) => (
  <LinkedRows
    rows={rows}
    href={(d) => `${base}/${d.id}`}
    main={documentLabel}
    sub={(d) => `${d.number}, ${money(d.total)}, ${d.issueDate ? day(d.issueDate) : d.createdAt ? dateOf(d.createdAt) : ""}`}
    end={(d) => <Badge value={d.status} />}
  />
);
