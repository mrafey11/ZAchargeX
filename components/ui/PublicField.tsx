"use client";

import { AnimatePresence, motion } from "motion/react";

/** Form fields of the public website: the booking form and campaign enquiry forms. */

export const inputClass = (invalid: boolean) =>
  `w-full rounded-2xl border bg-mint/60 py-4 pl-12 pr-4 text-ink placeholder-ink/35 outline-none transition focus:bg-white focus:ring-4 ${
    invalid ? "border-red-400 focus:ring-red-100" : "border-transparent focus:border-lime focus:ring-lime/20"
  }`;

export function Field({
  id,
  label,
  error,
  icon,
  optional,
  tall,
  hint,
  className = "",
  children,
}: {
  id: string;
  label: string;
  error?: string;
  icon: React.ReactNode;
  optional?: boolean;
  /** Keeps the icon on the first line of a multi-line field. */
  tall?: boolean;
  /** Shown under the field when there is no error. */
  hint?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-2 block text-sm font-medium text-ink/70">
        {label}
        {optional && <span className="font-normal text-muted"> (optional)</span>}
      </label>
      <div className="relative">
        <span className={`pointer-events-none absolute left-4 z-10 text-muted ${tall ? "top-[1.15rem]" : "top-1/2 -translate-y-1/2"}`}>{icon}</span>
        {children}
      </div>
      {hint && !error && (
        <p id={`${id}-hint`} className="mt-1.5 text-sm text-muted">
          {hint}
        </p>
      )}
      <FieldError id={`${id}-err`} error={error} />
    </div>
  );
}

export function FieldError({ id, error }: { id: string; error?: string }) {
  return (
    <AnimatePresence>
      {error && (
        <motion.p
          id={id}
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          className="mt-1.5 text-sm text-red-600"
        >
          {error}
        </motion.p>
      )}
    </AnimatePresence>
  );
}
