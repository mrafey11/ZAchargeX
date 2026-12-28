"use client";

import Link from "next/link";
import { ArrowLeft, CircleAlert, LoaderCircle, type LucideIcon } from "lucide-react";
import { sentence } from "@/lib/admin/format";

const variants = {
  primary: "bg-lime text-ink hover:bg-ink hover:text-white",
  dark: "bg-ink text-white hover:bg-leaf",
  outline: "border border-ink/15 bg-white text-ink hover:border-ink/40",
  danger: "border border-red-200 bg-white text-red-700 hover:bg-red-600 hover:text-white",
  ghost: "text-ink/70 hover:bg-mint hover:text-ink",
};
type Variant = keyof typeof variants;

const buttonClass = (variant: Variant, small: boolean, className: string) =>
  `inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full font-semibold transition-colors duration-200 disabled:pointer-events-none disabled:opacity-55 ${
    small ? "min-h-9 px-4 text-sm" : "min-h-11 px-5 text-sm"
  } ${variants[variant]} ${className}`;

export function Button({
  variant = "primary",
  small = false,
  busy = false,
  icon: Icon,
  className = "",
  children,
  disabled,
  type = "button",
  ...rest
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; small?: boolean; busy?: boolean; icon?: LucideIcon }) {
  return (
    <button type={type} disabled={disabled || busy} aria-busy={busy} className={buttonClass(variant, small, className)} {...rest}>
      {busy ? <LoaderCircle className="h-4 w-4 animate-spin" /> : Icon && <Icon className="h-4 w-4" />}
      {children}
    </button>
  );
}

export function ButtonLink({
  href,
  variant = "primary",
  small = false,
  icon: Icon,
  className = "",
  children,
}: {
  href: string;
  variant?: Variant;
  small?: boolean;
  icon?: LucideIcon;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <Link href={href} className={buttonClass(variant, small, className)}>
      {Icon && <Icon className="h-4 w-4" />}
      {children}
    </Link>
  );
}

export function PageHeader({ title, text, children }: { title: React.ReactNode; text?: React.ReactNode; children?: React.ReactNode }) {
  return (
    <header className="mb-6 flex flex-wrap items-end justify-between gap-4 md:mb-8">
      <div className="min-w-0">
        <h1 className="display break-words text-3xl md:text-4xl">{title}</h1>
        {text && <p className="mt-1.5 max-w-2xl text-muted">{text}</p>}
      </div>
      {children && <div className="flex flex-wrap gap-2">{children}</div>}
    </header>
  );
}

export function Card({ title, action, children, className = "" }: { title?: string; action?: React.ReactNode; children: React.ReactNode; className?: string }) {
  return (
    <section className={`rounded-3xl bg-white p-5 ring-1 ring-ink/5 md:p-7 ${className}`}>
      {title && (
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-semibold">{title}</h2>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

const tones: Record<string, string> = {
  // green: good, blue: moving, amber: needs attention, red: problem, grey: quiet
  won: "bg-pale text-leaf", accepted: "bg-pale text-leaf", paid: "bg-pale text-leaf", sent_email: "bg-pale text-leaf", active: "bg-pale text-leaf",
  new: "bg-sky-100 text-sky-800", sent: "bg-sky-100 text-sky-800", contacted: "bg-sky-100 text-sky-800", scheduled: "bg-sky-100 text-sky-800", sending: "bg-sky-100 text-sky-800",
  quoted: "bg-amber-100 text-amber-800", partially_paid: "bg-amber-100 text-amber-800", pending: "bg-amber-100 text-amber-800", paused: "bg-amber-100 text-amber-800",
  on: "bg-pale text-leaf",
  overdue: "bg-red-100 text-red-700", rejected: "bg-red-100 text-red-700", failed: "bg-red-100 text-red-700", lost: "bg-red-100 text-red-700",
};

const NAMES: Record<string, string> = { superseded: "Replaced" };

export function Badge({ value, label }: { value: string; label?: string }) {
  return (
    <span className={`inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ${tones[value] ?? "bg-ink/8 text-ink/70"}`}>
      {label ?? NAMES[value] ?? sentence(value)}
    </span>
  );
}

/** An email that was sent is finished (green); a quotation that was sent is still waiting (blue). */
export const EmailBadge = ({ status }: { status: string }) => <Badge value={status === "sent" ? "sent_email" : status} label={sentence(status)} />;

export function Skeleton({ className = "" }: { className?: string }) {
  return <div className={`animate-pulse rounded-xl bg-ink/8 ${className}`} />;
}

export function PageSkeleton() {
  return (
    <div role="status" aria-label="Loading">
      <Skeleton className="h-10 w-56" />
      <Skeleton className="mt-8 h-14 w-full rounded-3xl" />
      <Skeleton className="mt-4 h-80 w-full rounded-3xl" />
    </div>
  );
}

export function EmptyState({ icon: Icon, title, text, children }: { icon: LucideIcon; title: string; text?: string; children?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center px-6 py-14 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-pale text-leaf">
        <Icon className="h-6 w-6" />
      </span>
      <p className="mt-5 text-lg font-semibold">{title}</p>
      {text && <p className="mt-1 max-w-sm text-muted">{text}</p>}
      {children && <div className="mt-5">{children}</div>}
    </div>
  );
}

export function ErrorState({ error, onRetry }: { error: unknown; onRetry?: () => void }) {
  return (
    <div role="alert" className="flex flex-col items-center px-6 py-14 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-600">
        <CircleAlert className="h-6 w-6" />
      </span>
      <p className="mt-5 text-lg font-semibold">This couldn&apos;t be loaded</p>
      <p className="mt-1 max-w-sm text-muted">{error instanceof Error ? error.message : "Something went wrong."}</p>
      {onRetry && (
        <Button variant="outline" className="mt-5" onClick={onRetry}>
          Try again
        </Button>
      )}
    </div>
  );
}

/** Shows a loading or error state until the record is there. */
export function Loaded<T>({ result, children }: { result: { data: T | undefined; error: unknown; refetch: () => unknown }; children: (data: T) => React.ReactNode }) {
  if (result.data !== undefined) return children(result.data);
  if (result.error) return <ErrorState error={result.error} onRetry={() => void result.refetch()} />;
  return <PageSkeleton />;
}

export const BackLink = ({ href, children }: { href: string; children: React.ReactNode }) => (
  <Link href={href} className="mb-3 inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-ink">
    <ArrowLeft className="h-4 w-4" /> {children}
  </Link>
);

export const PhoneLink = ({ phone }: { phone: string }) => (
  <a href={`tel:${phone}`} className="hover:text-leaf hover:underline">
    {phone}
  </a>
);

export const EmailLink = ({ email }: { email: string }) => (
  <a href={`mailto:${email}`} className="hover:text-leaf hover:underline">
    {email}
  </a>
);

/** One headline number. Links to the list behind it when there is one. */
export function Stat({ label, value, note, href, bad = false }: { label: string; value: string; note?: React.ReactNode; href?: string; bad?: boolean }) {
  const body = (
    <>
      <p className="text-sm font-medium text-muted">{label}</p>
      <p className={`mt-2 break-words text-2xl font-semibold tracking-tight md:text-[1.7rem] ${bad ? "text-red-700" : ""}`}>{value}</p>
      {note && <p className="mt-1 text-sm text-muted">{note}</p>}
    </>
  );
  const className = "block min-w-0 rounded-3xl bg-white p-5 ring-1 ring-ink/5";
  return href ? (
    <Link href={href} className={`${className} transition-colors hover:bg-pale`}>
      {body}
    </Link>
  ) : (
    <div className={className}>{body}</div>
  );
}

/** Label and value pairs on detail pages. Empty values show a dash. */
export function Details({ items, narrow = false }: { items: [label: string, value: React.ReactNode][]; narrow?: boolean }) {
  return (
    <dl className={`grid gap-x-8 gap-y-4 ${narrow ? "" : "sm:grid-cols-2"}`}>
      {items.map(([label, value]) => (
        <div key={label} className="min-w-0">
          <dt className="text-sm text-muted">{label}</dt>
          <dd className="mt-0.5 whitespace-pre-line break-words font-medium">{value || "–"}</dd>
        </div>
      ))}
    </dl>
  );
}
