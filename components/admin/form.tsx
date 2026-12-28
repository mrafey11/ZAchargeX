"use client";

import { Fragment, useId, useState } from "react";
import { ChevronDown, Eye, EyeOff } from "lucide-react";
import type { FieldErrors } from "@/lib/admin/api";

const control = (invalid: boolean) =>
  `w-full rounded-xl border bg-white px-3.5 text-[15px] text-ink outline-none transition placeholder:text-ink/40 focus:ring-4 disabled:bg-mint disabled:text-ink/60 ${
    invalid ? "border-red-400 focus:ring-red-100" : "border-ink/15 focus:border-lime focus:ring-lime/20"
  }`;

type Common = { label: string; name: string; errors?: FieldErrors; hint?: string; className?: string; optional?: boolean; hideLabel?: boolean };

type Option = { value: string; label: string; group?: string };
/** Neighbouring options with the same group, in order. */
function grouped(options: Option[]) {
  const out: [string | undefined, Option[]][] = [];
  for (const o of options) {
    const last = out.at(-1);
    if (last && last[0] === o.group) last[1].push(o);
    else out.push([o.group, [o]]);
  }
  return out;
}

/** Label, control, hint and error, wired together for screen readers. */
function Field({ label, name, errors, hint, className = "", optional, hideLabel, children }: Common & { children: (props: { id: string; "aria-invalid": boolean; "aria-describedby"?: string }) => React.ReactNode }) {
  const id = useId();
  const error = errors?.[name];
  const note = error ?? hint;
  return (
    <div className={className} data-field={name}>
      <label htmlFor={id} className={hideLabel ? "sr-only" : "mb-1.5 block text-sm font-medium text-ink/75"}>
        {label}
        {optional && <span className="font-normal text-muted"> (optional)</span>}
      </label>
      {children({ id, "aria-invalid": !!error, "aria-describedby": note ? `${id}-note` : undefined })}
      {note && (
        <p id={`${id}-note`} className={`mt-1.5 text-sm ${error ? "text-red-600" : "text-muted"}`}>
          {note}
        </p>
      )}
    </div>
  );
}

const split = <T extends Common>(props: T) => {
  const { label, name, errors, hint, className, optional, hideLabel, ...rest } = props;
  return [{ label, name, errors, hint, className, optional, hideLabel }, rest] as const;
};

export function Input(props: Common & Omit<React.InputHTMLAttributes<HTMLInputElement>, "className">) {
  const [field, rest] = split(props);
  return <Field {...field}>{(a) => <input {...a} name={field.name} {...rest} className={`${control(a["aria-invalid"])} h-11`} />}</Field>;
}

export function Textarea(props: Common & Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, "className">) {
  const [field, rest] = split(props);
  return <Field {...field}>{(a) => <textarea {...a} name={field.name} rows={3} {...rest} className={`${control(a["aria-invalid"])} py-2.5 leading-relaxed`} />}</Field>;
}

export function Check({ label, hint, className = "", ...rest }: { label: React.ReactNode; hint?: string; className?: string } & Omit<React.InputHTMLAttributes<HTMLInputElement>, "type" | "className">) {
  return (
    <label className={`flex items-start gap-3 ${className}`}>
      <input type="checkbox" {...rest} className="mt-0.5 h-5 w-5 shrink-0 accent-leaf" />
      <span className="min-w-0">
        <span className="font-medium">{label}</span>
        {hint && <span className="block text-sm text-muted">{hint}</span>}
      </span>
    </label>
  );
}

export function Select({ options, ...props }: Common & Omit<React.SelectHTMLAttributes<HTMLSelectElement>, "className"> & { options: { value: string; label: string; group?: string }[] }) {
  const [field, rest] = split(props);
  return (
    <Field {...field}>
      {(a) => (
        <div className="relative">
          <select {...a} name={field.name} {...rest} className={`${control(a["aria-invalid"])} h-11 appearance-none pr-10`}>
            {grouped(options).map(([group, list]) => {
              const items = list.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ));
              return group ? (
                <optgroup key={group} label={group}>
                  {items}
                </optgroup>
              ) : (
                <Fragment key={list[0].value}>{items}</Fragment>
              );
            })}
          </select>
          <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
        </div>
      )}
    </Field>
  );
}

export function PasswordInput(props: Common & Omit<React.InputHTMLAttributes<HTMLInputElement>, "className" | "type">) {
  const [field, rest] = split(props);
  const [visible, setVisible] = useState(false);
  const Icon = visible ? EyeOff : Eye;
  return (
    <Field {...field}>
      {(a) => (
        <div className="relative">
          <input {...a} name={field.name} {...rest} type={visible ? "text" : "password"} className={`${control(a["aria-invalid"])} h-11 pr-12`} />
          <button
            type="button"
            onClick={() => setVisible((v) => !v)}
            aria-label={visible ? "Hide password" : "Show password"}
            className="absolute right-1 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-muted hover:text-ink"
          >
            <Icon className="h-4 w-4" />
          </button>
        </div>
      )}
    </Field>
  );
}

/** A message above the buttons for errors that don't belong to one field. */
export function FormError({ children }: { children?: React.ReactNode }) {
  if (!children) return null;
  return (
    <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
      {children}
    </p>
  );
}
