"use client";

import { memo, Suspense, useCallback, useEffect, useMemo, useRef, useState, type InputHTMLAttributes, type Ref } from "react";
import { useSearchParams } from "next/navigation";
import { ArrowRight, Calendar, Car, Check, ChevronDown, Info, LoaderCircle, Mail, MapPin, MessageSquare, Package, Phone, PlugZap, RotateCcw, User, type LucideIcon } from "lucide-react";
import { whatsappLink } from "@/lib/site";
import { scrollToResult } from "@/lib/motion";
import {
  AREAS,
  CHARGER_INTERESTS,
  NOT_SURE,
  OTHER_VEHICLE,
  checkBooking,
  todayISO,
  type BookingErrors,
  type BookingInput,
  type Options,
} from "@/lib/booking";
import { useEarlyInput, useLoaded } from "@/lib/early-input";
import { sendPublicForm, useSubmission } from "@/lib/public-form";
import { Field, FieldError, inputClass } from "@/components/ui/PublicField";
import ActivePill from "@/components/motion/ActivePill";
import Magnetic from "@/components/motion/Magnetic";
import WhatsAppIcon from "@/components/icons/WhatsAppIcon";

const empty: BookingInput = { name: "", phone: "", email: "", vehicle: "", vehicleOther: "", chargerKw: "", packageKey: "", deliveryDate: "", area: "", address: "", chargerInterest: "", message: "" };

const FIELDS = Object.keys(empty) as (keyof BookingInput)[];

type Status = { kind: "idle" } | { kind: "sending" } | { kind: "sent"; id: string } | { kind: "failed"; message: string };

const bookingMessage = (f: BookingInput, packageName?: string) =>
  [
    "New charger booking",
    `Name: ${f.name}`,
    `Phone: ${f.phone}`,
    f.email && `Email: ${f.email}`,
    `Vehicle: ${f.vehicle === OTHER_VEHICLE ? f.vehicleOther : f.vehicle}`,
    f.chargerKw && `Charger type: ${f.chargerKw} kW`,
    packageName && `Package: ${packageName}`,
    `Delivery date: ${f.deliveryDate}`,
    `Area: ${f.area}`,
    f.address && `Address: ${f.address}`,
    f.chargerInterest && `Has a charger: ${f.chargerInterest}`,
    f.message && `Message: ${f.message}`,
  ]
    .filter(Boolean)
    .join("\n");

export default function BookingForm({ options }: { options: Options }) {
  const [form, setForm] = useState<BookingInput>(empty);
  const [errors, setErrors] = useState<BookingErrors>({});
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const honeypot = useRef<HTMLInputElement>(null);
  const dateRef = useRef<HTMLInputElement>(null);
  const inFlight = useRef(false);
  const submission = useSubmission();

  // Today's date is set after hydration (it can't be part of the prerendered HTML).
  useEffect(() => {
    if (dateRef.current) dateRef.current.min = todayISO();
  }, [status.kind]);

  const packages = useMemo(() => [...options.packages, NOT_SURE], [options.packages]);
  const chargers = useMemo(() => options.chargers.map(String), [options.chargers]);
  const chosen = options.packages.find((p) => p.key === form.packageKey);
  // From a "Get a Quotation" button: /book?package=full
  const preselect = useCallback(
    (key: string) => {
      if (options.packages.some((p) => p.key === key)) setForm((f) => ({ ...f, packageKey: key }));
    },
    [options.packages]
  );

  // Always the same function, so typing in one field redraws only that field (they are all memo components).
  const update = useCallback((k: keyof BookingInput, v: string) => {
    setForm((f) => ({ ...f, [k]: v }));
    setErrors((e) => (e[k] ? { ...e, [k]: undefined } : e));
  }, []);
  useEarlyInput("bk-", FIELDS, update);
  const loaded = useLoaded();

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (inFlight.current) return;
    const found = checkBooking(form);
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) {
      document.getElementById(`bk-${first}`)?.focus();
      return;
    }

    inFlight.current = true;
    setStatus({ kind: "sending" });
    const result = await sendPublicForm<{ reference: string }>("/bookings", {
      ...form,
      chargerKw: Number(form.chargerKw),
      ...submission.read(),
      company: honeypot.current?.value ?? "",
    });
    inFlight.current = false;
    if (result.ok) {
      setStatus({ kind: "sent", id: result.data.reference });
      return;
    }
    setErrors(result.errors);
    setStatus({ kind: "failed", message: result.message });
  };

  const reset = () => {
    setForm(empty);
    setErrors({});
    setStatus({ kind: "idle" });
    submission.renew();
  };

  const sending = status.kind === "sending";
  const carOptions = useMemo(
    () => (
      <>
        <option value="">Select vehicle</option>
        {options.cars.map((c) => (
          <optgroup key={c.brand} label={c.brand}>
            {c.vehicles.map((v) => (
              <option key={v}>{v}</option>
            ))}
          </optgroup>
        ))}
        <option value={OTHER_VEHICLE}>Other</option>
      </>
    ),
    [options.cars]
  );
  const packageOptions = useMemo(
    () => (
      <>
        <option value="">Select package</option>
        {packages.map((p) => (
          <option key={p.key} value={p.key}>
            {p.name}
          </option>
        ))}
      </>
    ),
    [packages]
  );

  if (status.kind === "sent") {
    return (
      <div ref={scrollToResult} className="rise-in py-10 text-center" role="status">
        <div className="pop-in mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-lime text-ink shadow-[0_0_0_10px_rgba(61,220,42,0.15)]">
          <Check className="h-11 w-11" strokeWidth={3} />
        </div>
        <h3 className="display mt-8 text-4xl">Thanks, {form.name.split(" ")[0]}!</h3>
        <p className="mx-auto mt-3 max-w-sm text-muted">Your booking is in. We&apos;ll call you on {form.phone} to confirm your site survey.</p>
        <p className="mt-5 inline-flex items-center gap-2 rounded-full bg-mint px-4 py-2 font-mono text-sm">
          Reference <strong>{status.id}</strong>
        </p>
        <div>
          <button onClick={reset} className="mt-8 inline-flex items-center gap-2 text-sm font-semibold text-leaf">
            <RotateCcw className="h-4 w-4" /> Book another installation
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="relative grid gap-5 sm:grid-cols-2" aria-busy={sending}>
      <Suspense fallback={null}>
        <PackageFromLink onFound={preselect} />
      </Suspense>

      {/* Honeypot for bots: hidden from people and screen readers */}
      <div className="absolute -left-[9999px]" aria-hidden>
        <label>
          Company
          <input ref={honeypot} type="text" name="company" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <TextField name="name" label="Full name" icon={User} value={form.name} error={errors.name} onChange={update} placeholder="Your name" autoComplete="name" wide />
      <TextField name="phone" label="Phone / WhatsApp number" icon={Phone} value={form.phone} error={errors.phone} onChange={update} type="tel" inputMode="tel" placeholder="03XX XXXXXXX" autoComplete="tel" />
      <TextField name="email" label="Email" icon={Mail} value={form.email} error={errors.email} onChange={update} type="email" placeholder="you@example.com" maxLength={254} autoComplete="email" />

      <SelectField name="vehicle" label="Vehicle" icon={Car} value={form.vehicle} error={errors.vehicle} onChange={update}>
        {carOptions}
      </SelectField>

      <TextField name="deliveryDate" label="Delivery date" icon={Calendar} value={form.deliveryDate} error={errors.deliveryDate} onChange={update} inputRef={dateRef} type="date" />

      {form.vehicle === OTHER_VEHICLE && (
        <TextField name="vehicleOther" label="Which car?" icon={Car} value={form.vehicleOther} error={errors.vehicleOther} onChange={update} placeholder="Brand and model" maxLength={80} wide />
      )}

      <PillChoice name="chargerKw" label="Charger type" values={chargers} unit=" kW" value={form.chargerKw} onChange={update} error={errors.chargerKw} />

      <SelectField
        name="packageKey"
        label="Package"
        icon={Package}
        value={form.packageKey}
        error={errors.packageKey}
        onChange={update}
        hint={chosen ? `Best for: ${chosen.bestFor}. The charger unit is not included.` : undefined}
        wide
      >
        {packageOptions}
      </SelectField>

      <PillChoice name="area" label="Area" values={AREAS} value={form.area} onChange={update} error={errors.area} />

      <TextField name="address" label="Address" icon={MapPin} value={form.address} error={errors.address} onChange={update} placeholder="House, street and sector" maxLength={300} autoComplete="street-address" optional wide />

      <SelectField name="chargerInterest" label="Do you have a charger?" icon={PlugZap} value={form.chargerInterest} error={errors.chargerInterest} onChange={update} optional wide>
        {CHARGER_OPTIONS}
      </SelectField>

      <MessageField value={form.message} error={errors.message} onChange={update} />

      {status.kind === "failed" && (
        <div className="rise-in flex flex-wrap items-center gap-3 rounded-2xl bg-red-50 p-4 text-sm text-red-700 sm:col-span-2" role="alert">
          <Info className="h-5 w-5 shrink-0" />
          <span className="flex-1">{status.message}</span>
          <a
            href={whatsappLink(bookingMessage(form, packages.find((p) => p.key === form.packageKey)?.name))}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-[#25D366] px-4 py-2 font-semibold text-white"
          >
            <WhatsAppIcon className="h-4 w-4" /> Send on WhatsApp
          </a>
        </div>
      )}

      <Magnetic strength={0.15} className="sm:col-span-2">
        <button
          type="submit"
          aria-busy={sending}
          disabled={sending || !loaded}
          className="group relative mt-2 flex w-full items-center justify-center gap-3 overflow-hidden rounded-full bg-ink px-8 py-5 text-lg font-semibold text-white transition aria-busy:opacity-70"
        >
          <span className="absolute inset-0 translate-y-full bg-lime transition-transform duration-700 ease-expo group-hover:translate-y-0 group-disabled:translate-y-full" />
          <span className="relative flex items-center gap-3 transition-colors duration-500 group-hover:text-ink">
            {sending ? (
              <>
                <LoaderCircle className="h-5 w-5 animate-spin" /> Sending…
              </>
            ) : (
              <>
                Book my installation
                <ArrowRight className="h-5 w-5 transition-transform duration-500 group-hover:translate-x-1" />
              </>
            )}
          </span>
        </button>
      </Magnetic>
      <p className="text-center text-xs text-muted sm:col-span-2">Nothing to pay now. We&apos;ll call you to confirm your site survey.</p>
    </form>
  );
}

const CHARGER_OPTIONS = (
  <>
    <option value="">Choose one</option>
    {CHARGER_INTERESTS.map((v) => (
      <option key={v}>{v}</option>
    ))}
  </>
);

type FieldProps = {
  name: keyof BookingInput;
  label: string;
  icon: LucideIcon;
  value: string;
  error?: string;
  onChange: (name: keyof BookingInput, value: string) => void;
  optional?: boolean;
  /** Full width of the form. */
  wide?: boolean;
};

// Hides the browser's own calendar icon but keeps it clickable across the whole field.
const DATE_CLASS =
  "relative [&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:inset-0 [&::-webkit-calendar-picker-indicator]:h-full [&::-webkit-calendar-picker-indicator]:w-full [&::-webkit-calendar-picker-indicator]:cursor-pointer [&::-webkit-calendar-picker-indicator]:opacity-0";

const TextField = memo(function TextField({
  name,
  label,
  icon: Icon,
  value,
  error,
  onChange,
  optional,
  wide,
  inputRef,
  ...input
}: FieldProps & { inputRef?: Ref<HTMLInputElement> } & Pick<InputHTMLAttributes<HTMLInputElement>, "type" | "inputMode" | "placeholder" | "maxLength" | "autoComplete">) {
  const id = `bk-${name}`;
  return (
    <Field id={id} label={label} optional={optional} error={error} icon={<Icon className="h-5 w-5" />} className={wide ? "sm:col-span-2" : ""}>
      <input
        id={id}
        ref={inputRef}
        className={`${inputClass(!!error)} ${input.type === "date" ? DATE_CLASS : ""}`}
        value={value}
        onChange={(e) => onChange(name, e.target.value)}
        aria-invalid={!!error}
        aria-describedby={error ? `${id}-err` : undefined}
        {...input}
      />
    </Field>
  );
});

const SelectField = memo(function SelectField({ name, label, icon: Icon, value, error, onChange, optional, wide, hint, children }: FieldProps & { hint?: string; children: React.ReactNode }) {
  const id = `bk-${name}`;
  return (
    <Field id={id} label={label} optional={optional} error={error} hint={hint} icon={<Icon className="h-5 w-5" />} className={wide ? "sm:col-span-2" : ""}>
      <select
        id={id}
        className={`${inputClass(!!error)} appearance-none pr-10`}
        value={value}
        onChange={(e) => onChange(name, e.target.value)}
        aria-invalid={!!error}
        aria-describedby={error ? `${id}-err` : hint ? `${id}-hint` : undefined}
      >
        {children}
      </select>
      <ChevronDown className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
    </Field>
  );
});

const MessageField = memo(function MessageField({ value, error, onChange }: Pick<FieldProps, "value" | "error" | "onChange">) {
  return (
    <Field id="bk-message" label="Message" optional tall error={error} icon={<MessageSquare className="h-5 w-5" />} className="sm:col-span-2">
      <textarea
        id="bk-message"
        rows={3}
        className={`${inputClass(!!error)} block resize-y`}
        placeholder="Anything we should know about your home or parking?"
        maxLength={1000}
        value={value}
        onChange={(e) => onChange("message", e.target.value)}
        aria-invalid={!!error}
        aria-describedby={error ? "bk-message-err" : undefined}
      />
    </Field>
  );
});

/** Reads ?package= in the browser, so the rest of the page can still be built ahead of time. */
function PackageFromLink({ onFound }: { onFound: (key: string) => void }) {
  const key = useSearchParams().get("package");
  useEffect(() => {
    if (key) onFound(key);
  }, [key, onFound]);
  return null;
}

/** A row of buttons where one can be chosen, with arrow-key support. */
const PillChoice = memo(function PillChoice({
  name,
  label,
  values,
  unit = "",
  value,
  onChange,
  error,
}: Omit<FieldProps, "icon"> & { values: readonly string[]; unit?: string }) {
  const id = `bk-${name}`;
  return (
    <fieldset className="sm:col-span-2" aria-describedby={error ? `${id}-err` : undefined}>
      <legend className="mb-2 text-sm font-medium text-ink/70">{label}</legend>
      <div
        role="radiogroup"
        aria-label={label}
        aria-invalid={!!error}
        className="relative grid auto-cols-fr grid-flow-col gap-2 rounded-2xl bg-mint p-1.5"
        onKeyDown={(e) => {
          const step = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
          if (!step) return;
          e.preventDefault();
          const radios = [...e.currentTarget.querySelectorAll<HTMLButtonElement>("[role=radio]")];
          const current = radios.indexOf(document.activeElement as HTMLButtonElement);
          const next = (Math.max(current, 0) + step + values.length) % values.length;
          onChange(name, values[next]);
          radios[next]?.focus();
        }}
      >
        {values.map((v, i) => {
          const active = value === v;
          return (
            <button
              type="button"
              role="radio"
              aria-checked={active}
              tabIndex={active || (!value && i === 0) ? 0 : -1}
              id={i === 0 ? id : undefined}
              key={v}
              onClick={() => onChange(name, v)}
              className="relative rounded-xl px-4 py-3.5 font-medium"
            >
              {active && <ActivePill group={id} className="rounded-xl bg-lime shadow-sm" />}
              <span className="relative">{v}{unit}</span>
            </button>
          );
        })}
      </div>
      <FieldError id={`${id}-err`} error={error} />
    </fieldset>
  );
});
