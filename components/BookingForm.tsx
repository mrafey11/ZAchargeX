"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ArrowRight, Calendar, Car, Check, ChevronDown, Info, LoaderCircle, Phone, RotateCcw, User } from "lucide-react";
import { SITE, whatsappLink } from "@/lib/site";
import { EASE } from "@/lib/motion";
import {
  AREAS,
  VEHICLES,
  todayISO,
  validateBooking,
  type BookingErrors,
  type BookingInput,
  type BookingResponse,
} from "@/lib/booking";
import Reveal from "@/components/ui/Reveal";
import TextReveal from "@/components/motion/TextReveal";
import Magnetic from "@/components/motion/Magnetic";
import WhatsAppIcon from "@/components/icons/WhatsAppIcon";

const empty: BookingInput = { name: "", phone: "", vehicle: "", date: "", area: "" };

type Status = { kind: "idle" } | { kind: "sending" } | { kind: "sent"; id: string } | { kind: "failed"; message: string };

const bookingMessage = (f: BookingInput) =>
  `New charger booking\nName: ${f.name}\nPhone: ${f.phone}\nVehicle: ${f.vehicle}\nDelivery date: ${f.date}\nArea: ${f.area}`;

export default function BookingForm() {
  const [form, setForm] = useState<BookingInput>(empty);
  const [errors, setErrors] = useState<BookingErrors>({});
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const honeypot = useRef<HTMLInputElement>(null);
  const dateRef = useRef<HTMLInputElement>(null);

  // Today's date is set after hydration (it can't be part of the prerendered HTML).
  useEffect(() => {
    if (dateRef.current) dateRef.current.min = todayISO();
  }, [status.kind]);

  const update = (k: keyof BookingInput, v: string) => {
    setForm((f) => ({ ...f, [k]: v }));
    if (errors[k]) setErrors((e) => ({ ...e, [k]: undefined }));
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const check = validateBooking(form);
    if (!check.ok) {
      setErrors(check.errors);
      document.getElementById(`bk-${Object.keys(check.errors)[0]}`)?.focus();
      return;
    }

    setStatus({ kind: "sending" });
    try {
      const res = await fetch("/api/booking", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...check.data, company: honeypot.current?.value ?? "" }),
      });
      const data = (await res.json().catch(() => null)) as BookingResponse | null;

      if (res.ok && data?.ok) {
        setStatus({ kind: "sent", id: data.id });
        return;
      }
      if (data && !data.ok && data.errors) setErrors(data.errors);
      setStatus({ kind: "failed", message: data && !data.ok ? data.message : "Something went wrong. Please try again." });
    } catch {
      setStatus({ kind: "failed", message: "You appear to be offline. Please try again, or send your booking on WhatsApp." });
    }
  };

  const reset = () => {
    setForm(empty);
    setErrors({});
    setStatus({ kind: "idle" });
  };

  const sending = status.kind === "sending";

  return (
    <section id="book" className="relative overflow-hidden bg-pale pb-28 pt-36 md:pb-36 md:pt-44">
      <div className="dot-grid pointer-events-none absolute inset-0 opacity-60" />
      <div className="pointer-events-none absolute -left-40 bottom-0 h-[480px] w-[480px] rounded-full bg-lime/40 blur-[140px]" />

      <div className="relative mx-auto grid max-w-7xl gap-14 px-5 md:px-8 lg:grid-cols-[1fr_1.1fr]">
        <div>
          <TextReveal as="h1" className="display text-5xl leading-[0.98] md:text-7xl">
            Get your charger ready before you drive home.
          </TextReveal>
          <Reveal delay={0.15}>
            <p className="mt-6 max-w-md text-lg text-ink/70">
              Tell us about your delivery and we&apos;ll schedule your site survey. Installation from {SITE.price}.
            </p>
          </Reveal>
          <Reveal delay={0.25} className="mt-10 space-y-3">
            <ContactCard href={SITE.phoneHref} icon={<Phone className="h-5 w-5" />} label="Call us" value={SITE.phone} />
            <ContactCard
              href={whatsappLink()}
              external
              icon={<WhatsAppIcon className="h-5 w-5" />}
              label="WhatsApp"
              value="Chat with our team"
              iconClass="bg-[#25D366] text-white"
            />
          </Reveal>
        </div>

        <Reveal delay={0.1}>
          <div className="rounded-[2rem] bg-white p-6 shadow-[0_40px_100px_-40px_rgba(11,26,13,0.35)] md:p-10">
            <AnimatePresence mode="wait">
              {status.kind === "sent" ? (
                <motion.div
                  key="done"
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.5, ease: EASE }}
                  className="py-10 text-center"
                  role="status"
                >
                  <motion.div
                    initial={{ scale: 0, rotate: -45 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{ type: "spring", stiffness: 260, damping: 16 }}
                    className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-lime text-ink shadow-[0_0_0_10px_rgba(61,220,42,0.15)]"
                  >
                    <Check className="h-11 w-11" strokeWidth={3} />
                  </motion.div>
                  <h3 className="display mt-8 text-4xl">Thanks, {form.name.split(" ")[0]}!</h3>
                  <p className="mx-auto mt-3 max-w-sm text-muted">
                    Your booking is in. We&apos;ll call you on {form.phone} to confirm your site survey.
                  </p>
                  <p className="mt-5 inline-flex items-center gap-2 rounded-full bg-mint px-4 py-2 font-mono text-sm">
                    Reference <strong>{status.id}</strong>
                  </p>
                  <div>
                    <button onClick={reset} className="mt-8 inline-flex items-center gap-2 text-sm font-semibold text-leaf">
                      <RotateCcw className="h-4 w-4" /> Book another installation
                    </button>
                  </div>
                </motion.div>
              ) : (
                <motion.form
                  key="form"
                  onSubmit={onSubmit}
                  noValidate
                  exit={{ opacity: 0, y: -10 }}
                  className="grid gap-5 sm:grid-cols-2"
                  aria-busy={sending}
                >
                  {/* Honeypot for bots: hidden from people and screen readers */}
                  <div className="absolute -left-[9999px]" aria-hidden>
                    <label>
                      Company
                      <input ref={honeypot} type="text" name="company" tabIndex={-1} autoComplete="off" />
                    </label>
                  </div>

                  <Field id="name" label="Full name" error={errors.name} icon={<User className="h-5 w-5" />} className="sm:col-span-2">
                    <input
                      id="bk-name"
                      className={inputClass(!!errors.name)}
                      placeholder="Your name"
                      value={form.name}
                      onChange={(e) => update("name", e.target.value)}
                      autoComplete="name"
                      aria-invalid={!!errors.name}
                      aria-describedby={errors.name ? "bk-name-err" : undefined}
                    />
                  </Field>

                  <Field id="phone" label="Phone number" error={errors.phone} icon={<Phone className="h-5 w-5" />} className="sm:col-span-2">
                    <input
                      id="bk-phone"
                      type="tel"
                      inputMode="tel"
                      className={inputClass(!!errors.phone)}
                      placeholder="03XX XXXXXXX"
                      value={form.phone}
                      onChange={(e) => update("phone", e.target.value)}
                      autoComplete="tel"
                      aria-invalid={!!errors.phone}
                      aria-describedby={errors.phone ? "bk-phone-err" : undefined}
                    />
                  </Field>

                  <Field id="vehicle" label="Vehicle" error={errors.vehicle} icon={<Car className="h-5 w-5" />}>
                    <select
                      id="bk-vehicle"
                      className={`${inputClass(!!errors.vehicle)} appearance-none pr-10`}
                      value={form.vehicle}
                      onChange={(e) => update("vehicle", e.target.value)}
                      aria-invalid={!!errors.vehicle}
                      aria-describedby={errors.vehicle ? "bk-vehicle-err" : undefined}
                    >
                      <option value="">Select vehicle</option>
                      {VEHICLES.map((v) => (
                        <option key={v}>{v}</option>
                      ))}
                    </select>
                    <ChevronDown className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                  </Field>

                  <Field id="date" label="Delivery date" error={errors.date} icon={<Calendar className="h-5 w-5" />}>
                    <input
                      id="bk-date"
                      ref={dateRef}
                      type="date"
                      // Hide the browser's own calendar icon but keep it clickable across the whole field
                      className={`${inputClass(!!errors.date)} relative [&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:inset-0 [&::-webkit-calendar-picker-indicator]:h-full [&::-webkit-calendar-picker-indicator]:w-full [&::-webkit-calendar-picker-indicator]:cursor-pointer [&::-webkit-calendar-picker-indicator]:opacity-0`}
                      value={form.date}
                      onChange={(e) => update("date", e.target.value)}
                      aria-invalid={!!errors.date}
                      aria-describedby={errors.date ? "bk-date-err" : undefined}
                    />
                  </Field>

                  <fieldset className="sm:col-span-2" aria-describedby={errors.area ? "bk-area-err" : undefined}>
                    <legend className="mb-2 text-sm font-medium text-ink/70">Area</legend>
                    <div
                      role="radiogroup"
                      aria-label="Area"
                      aria-invalid={!!errors.area}
                      className="relative grid grid-cols-2 gap-2 rounded-2xl bg-mint p-1.5"
                      onKeyDown={(e) => {
                        const step = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
                        if (!step) return;
                        e.preventDefault();
                        const radios = [...e.currentTarget.querySelectorAll<HTMLButtonElement>("[role=radio]")];
                        const current = radios.indexOf(document.activeElement as HTMLButtonElement);
                        const next = (Math.max(current, 0) + step + AREAS.length) % AREAS.length;
                        update("area", AREAS[next]);
                        radios[next]?.focus();
                      }}
                    >
                      {AREAS.map((a, i) => {
                        const active = form.area === a;
                        return (
                          <button
                            type="button"
                            role="radio"
                            aria-checked={active}
                            tabIndex={active || (!form.area && i === 0) ? 0 : -1}
                            id={i === 0 ? "bk-area" : undefined}
                            key={a}
                            onClick={() => update("area", a)}
                            className="relative rounded-xl px-4 py-3.5 font-medium"
                          >
                            {active && (
                              <motion.span
                                layoutId="area-pill"
                                transition={{ type: "spring", stiffness: 400, damping: 32 }}
                                className="absolute inset-0 rounded-xl bg-lime shadow-sm"
                              />
                            )}
                            <span className="relative">{a}</span>
                          </button>
                        );
                      })}
                    </div>
                    <FieldError id="bk-area-err" error={errors.area} />
                  </fieldset>

                  <AnimatePresence>
                    {status.kind === "failed" && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        className="overflow-hidden sm:col-span-2"
                        role="alert"
                      >
                        <div className="flex flex-wrap items-center gap-3 rounded-2xl bg-red-50 p-4 text-sm text-red-700">
                          <Info className="h-5 w-5 shrink-0" />
                          <span className="flex-1">{status.message}</span>
                          <a
                            href={whatsappLink(bookingMessage(form))}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 rounded-full bg-[#25D366] px-4 py-2 font-semibold text-white"
                          >
                            <WhatsAppIcon className="h-4 w-4" /> Send on WhatsApp
                          </a>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <Magnetic strength={0.15} className="sm:col-span-2">
                    <button
                      type="submit"
                      disabled={sending}

                      className="group relative mt-2 flex w-full items-center justify-center gap-3 overflow-hidden rounded-full bg-ink px-8 py-5 text-lg font-semibold text-white transition disabled:opacity-70"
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
                  <p className="text-center text-xs text-muted sm:col-span-2">
                    Service charge from {SITE.price}. Materials and earthing quoted separately in writing.
                  </p>
                </motion.form>
              )}
            </AnimatePresence>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

const inputClass = (invalid: boolean) =>
  `w-full rounded-2xl border bg-mint/60 py-4 pl-12 pr-4 text-ink placeholder-ink/35 outline-none transition focus:bg-white focus:ring-4 ${
    invalid ? "border-red-400 focus:ring-red-100" : "border-transparent focus:border-lime focus:ring-lime/20"
  }`;

function Field({
  id,
  label,
  error,
  icon,
  className = "",
  children,
}: {
  id: string;
  label: string;
  error?: string;
  icon: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={className}>
      <label htmlFor={`bk-${id}`} className="mb-2 block text-sm font-medium text-ink/70">
        {label}
      </label>
      <div className="relative">
        <span className="pointer-events-none absolute left-4 top-1/2 z-10 -translate-y-1/2 text-muted">{icon}</span>
        {children}
      </div>
      <FieldError id={`bk-${id}-err`} error={error} />
    </div>
  );
}

function FieldError({ id, error }: { id: string; error?: string }) {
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

function ContactCard({
  href,
  icon,
  label,
  value,
  external,
  iconClass = "bg-lime text-ink",
}: {
  href: string;
  icon: React.ReactNode;
  label: string;
  value: string;
  external?: boolean;
  iconClass?: string;
}) {
  return (
    <a
      href={href}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className="group flex max-w-md items-center gap-4 rounded-3xl bg-white/70 p-4 pr-6 backdrop-blur transition hover:bg-white"
    >
      <span className={`flex h-12 w-12 items-center justify-center rounded-2xl ${iconClass}`}>{icon}</span>
      <div className="flex-1">
        <p className="text-sm text-muted">{label}</p>
        <p className="font-semibold">{value}</p>
      </div>
      <ArrowRight className="h-5 w-5 -translate-x-2 opacity-0 transition duration-500 group-hover:translate-x-0 group-hover:opacity-100" />
    </a>
  );
}
