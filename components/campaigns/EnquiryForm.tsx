"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight, Check, ChevronDown, Info, LoaderCircle, Mail, MapPin, MessageSquare, Phone, User } from "lucide-react";
import { AREAS } from "@/lib/booking";
import { trackCampaign } from "@/lib/campaigns";
import { scrollToResult } from "@/lib/motion";
import { useEarlyInput, useLoaded } from "@/lib/early-input";
import { emailError, isMobile, sendPublicForm, useSubmission } from "@/lib/public-form";
import { whatsappLink } from "@/lib/site";
import { Field, inputClass } from "@/components/ui/PublicField";
import WhatsAppIcon from "@/components/icons/WhatsAppIcon";

type Values = { name: string; phone: string; email: string; area: string; message: string };
type Errors = Partial<Record<keyof Values, string>>;
type Status = { kind: "idle" | "sending" | "sent" } | { kind: "failed"; message: string };

const empty: Values = { name: "", phone: "", email: "", area: "", message: "" };

function check(v: Values): Errors {
  const errors: Errors = {};
  if (v.name.trim().length < 2) errors.name = "Enter your name";
  if (!isMobile(v.phone)) errors.phone = "Enter a mobile number like 0306 5559449";
  const email = emailError(v.email);
  if (email) errors.email = email;
  return errors;
}

/** The enquiry form on a campaign page. Each one becomes a lead linked to the campaign. */
export default function EnquiryForm({ slug, title }: { slug: string; title: string }) {
  const [form, setForm] = useState(empty);
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const honeypot = useRef<HTMLInputElement>(null);
  const inFlight = useRef(false);
  const submission = useSubmission();
  const sending = status.kind === "sending";

  // Opening the page counts as seeing the campaign, also from a shared link.
  useEffect(() => trackCampaign(slug, "view"), [slug]);

  const loaded = useLoaded();
  useEarlyInput("eq-", Object.keys(empty) as (keyof Values)[], (name, value) => setForm((f) => ({ ...f, [name]: value })));

  const field = (name: keyof Values) => ({
    id: `eq-${name}`,
    value: form[name],
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
      const { value } = e.target;
      setForm((f) => ({ ...f, [name]: value }));
      if (errors[name]) setErrors((x) => ({ ...x, [name]: undefined }));
    },
    className: inputClass(!!errors[name]),
    "aria-invalid": !!errors[name],
    "aria-describedby": errors[name] ? `eq-${name}-err` : undefined,
  });

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (inFlight.current) return;
    const found = check(form);
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) {
      document.getElementById(`eq-${first}`)?.focus();
      return;
    }
    inFlight.current = true;
    setStatus({ kind: "sending" });
    const result = await sendPublicForm(`/campaigns/${slug}/enquiries`, { ...form, ...submission.read(), company: honeypot.current?.value ?? "" });
    inFlight.current = false;
    if (result.ok) return setStatus({ kind: "sent" });
    setErrors(result.errors);
    setStatus({ kind: "failed", message: result.message });
  };

  if (status.kind === "sent") {
    return (
      <div role="status" ref={scrollToResult} className="py-10 text-center">
        <span className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-lime shadow-[0_0_0_10px_rgba(61,220,42,0.15)]">
          <Check className="h-9 w-9" strokeWidth={3} />
        </span>
        <h2 className="display mt-8 break-words text-4xl">Thanks, {form.name.trim().split(" ")[0]}!</h2>
        <p className="mx-auto mt-3 max-w-sm text-muted">We have your enquiry. We&apos;ll call you on {form.phone} soon.</p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate aria-busy={sending} className="relative grid gap-5">
      <h2 className="text-2xl font-semibold">Leave your details</h2>
      {/* Honeypot for bots: hidden from people and screen readers */}
      <div className="absolute -left-[9999px]" aria-hidden>
        <label>
          Company
          <input ref={honeypot} type="text" name="company" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <Field id="eq-name" label="Full name" error={errors.name} icon={<User className="h-5 w-5" />}>
        <input {...field("name")} placeholder="Your name" maxLength={120} autoComplete="name" />
      </Field>
      <Field id="eq-phone" label="Phone number" error={errors.phone} icon={<Phone className="h-5 w-5" />}>
        <input {...field("phone")} type="tel" inputMode="tel" placeholder="03XX XXXXXXX" autoComplete="tel" />
      </Field>
      <Field id="eq-email" label="Email" error={errors.email} icon={<Mail className="h-5 w-5" />}>
        <input {...field("email")} type="email" placeholder="you@example.com" maxLength={254} autoComplete="email" />
      </Field>
      <Field id="eq-area" label="Area" optional error={errors.area} icon={<MapPin className="h-5 w-5" />}>
        <select {...field("area")} className={`${inputClass(!!errors.area)} appearance-none pr-10`}>
          <option value="">Choose your city</option>
          {AREAS.map((a) => (
            <option key={a}>{a}</option>
          ))}
        </select>
        <ChevronDown className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
      </Field>
      <Field id="eq-message" label="Message" optional tall error={errors.message} icon={<MessageSquare className="h-5 w-5" />}>
        <textarea {...field("message")} rows={3} maxLength={1000} placeholder="Your EV, your home, or a question" className={`${inputClass(!!errors.message)} block resize-y`} />
      </Field>

      {status.kind === "failed" && (
        <div role="alert" className="flex flex-wrap items-center gap-3 rounded-2xl bg-red-50 p-4 text-sm text-red-700">
          <Info className="h-5 w-5 shrink-0" />
          <span className="flex-1">{status.message}</span>
          <a
            href={whatsappLink(
              [`Hi ZA ChargeX, I'm interested in: ${title}`, `Name: ${form.name}`, `Phone: ${form.phone}`, form.area && `Area: ${form.area}`, form.message].filter(Boolean).join("\n")
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-[#25D366] px-4 py-2 font-semibold text-white"
          >
            <WhatsAppIcon className="h-4 w-4" /> Send on WhatsApp
          </a>
        </div>
      )}

      <button
        type="submit"
        aria-busy={sending}
        disabled={sending || !loaded}
        className="flex w-full items-center justify-center gap-3 rounded-full bg-ink px-8 py-5 text-lg font-semibold text-white transition-colors duration-300 hover:bg-lime hover:text-ink aria-busy:opacity-70"
      >
        {sending ? (
          <>
            <LoaderCircle className="h-5 w-5 animate-spin" /> Sending…
          </>
        ) : (
          <>
            Send my enquiry <ArrowRight className="h-5 w-5" />
          </>
        )}
      </button>
    </form>
  );
}
