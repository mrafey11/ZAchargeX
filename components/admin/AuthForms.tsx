"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { api, ApiError, type FieldErrors } from "@/lib/admin/api";
import { useLoaded } from "@/lib/early-input";
import { FormError, Input, PasswordInput } from "./form";
import { Button } from "./ui";

/** Submits a sign-in form. These pages run before login, so they don't use the CRM's data layer. */
function useSubmit() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);
  const submit = async (work: () => Promise<void>) => {
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      await work();
    } catch (e) {
      setError(e instanceof ApiError ? e : new ApiError(0, "Something went wrong. Please try again."));
      setBusy(false);
    }
  };
  const errors: FieldErrors = error?.errors ?? {};
  return { busy, setBusy, submit, errors, formError: error && !Object.keys(errors).length ? error.message : undefined };
}

const Title = ({ title, text }: { title: string; text: string }) => (
  <>
    <h1 className="display mt-8 text-3xl">{title}</h1>
    <p className="mt-2 text-muted">{text}</p>
  </>
);

const TextLink = ({ href, children }: { href: string; children: React.ReactNode }) => (
  <Link href={href} className="text-sm font-semibold text-leaf underline-offset-4 hover:underline">
    {children}
  </Link>
);

/** Where to go after signing in: ?next=/admin/leads, plus any filters the link had. Only ever a CRM page, never another site. */
function nextPage() {
  const params = new URLSearchParams(window.location.search);
  const next = params.get("next") ?? "";
  if (!/^\/admin(\/|$)/.test(next)) return "/admin";
  params.delete("next");
  const filters = params.toString();
  return filters ? `${next}${next.includes("?") ? "&" : "?"}${filters}` : next;
}

// The address is only read when signing in, so the whole form is part of the page from the start.
export function LoginForm() {
  const loaded = useLoaded();
  const { busy, submit, errors, formError } = useSubmit();
  return (
    <>
      <Title title="Staff sign in" text="Use the account your admin gave you." />
      <form
        method="post" // never put what was typed into the address
        className="mt-8 space-y-5"
        onSubmit={(e) => {
          e.preventDefault();
          const form = new FormData(e.currentTarget);
          void submit(async () => {
            await api.post("/auth/login", { email: form.get("email"), password: form.get("password") }, { auth: false });
            window.location.assign(nextPage());
          });
        }}
      >
        <Input label="Email" name="email" type="email" autoComplete="username" required autoFocus errors={errors} />
        <PasswordInput label="Password" name="password" autoComplete="current-password" required errors={errors} />
        <FormError>{formError}</FormError>
        <Button type="submit" busy={busy} disabled={!loaded} className="w-full">
          Sign in
        </Button>
        <p className="text-center">
          <TextLink href="/admin/forgot-password">Forgot your password?</TextLink>
        </p>
      </form>
    </>
  );
}

export function ForgotPasswordForm() {
  const [sent, setSent] = useState("");
  const loaded = useLoaded();
  const { busy, submit, errors, formError } = useSubmit();
  if (sent) {
    return (
      <div role="status">
        <Title title="Check your email" text={`${sent} The link works for one hour.`} />
        <p className="mt-8">
          <TextLink href="/admin/login">Back to sign in</TextLink>
        </p>
      </div>
    );
  }
  return (
    <>
      <Title title="Reset your password" text="We'll email you a link to choose a new one." />
      <form
        method="post" // never put what was typed into the address
        className="mt-8 space-y-5"
        onSubmit={(e) => {
          e.preventDefault();
          const email = new FormData(e.currentTarget).get("email");
          void submit(async () => {
            const { message } = await api.post<{ message: string }>("/auth/forgot-password", { email }, { auth: false });
            setSent(message);
          });
        }}
      >
        <Input label="Email" name="email" type="email" autoComplete="username" required autoFocus errors={errors} />
        <FormError>{formError}</FormError>
        <Button type="submit" busy={busy} disabled={!loaded} className="w-full">
          Send reset link
        </Button>
        <p className="text-center">
          <TextLink href="/admin/login">Back to sign in</TextLink>
        </p>
      </form>
    </>
  );
}

export const ResetPasswordForm = () => (
  <NewPasswordForm
    endpoint="/auth/reset-password"
    title="Choose a new password"
    text="Use at least 10 characters. You'll be signed out on other devices."
    done="Password changed"
    incomplete="Open the link from your email again, or ask for a new one."
    retry={{ href: "/admin/forgot-password", label: "Send a new link" }}
  />
);

/** From the invitation email: new staff choose their first password here. */
export const AcceptInviteForm = () => (
  <NewPasswordForm
    endpoint="/auth/accept-invite"
    title="Welcome to ZA ChargeX"
    text="Choose a password for your CRM account. Use at least 10 characters."
    done="Your password is saved"
    incomplete="Open the link from your invitation email again, or ask your admin for a new one."
    retry={{ href: "/admin/login", label: "Go to sign in" }}
  />
);

function NewPasswordForm({ endpoint, title, text, done: doneTitle, incomplete, retry }: { endpoint: string; title: string; text: string; done: string; incomplete: string; retry: { href: string; label: string } }) {
  const params = useSearchParams();
  const [token] = useState(() => params.get("token") ?? "");
  const [done, setDone] = useState(false);
  const [mismatch, setMismatch] = useState(false);
  const { busy, submit, errors, formError } = useSubmit();

  // Take the one-time token out of the address bar and history.
  useEffect(() => {
    if (token) window.history.replaceState(null, "", window.location.pathname);
  }, [token]);

  if (done || !token) {
    return (
      <div role="status">
        <Title title={done ? doneTitle : "This link is incomplete"} text={done ? "You can sign in with your new password." : incomplete} />
        <p className="mt-8">
          <TextLink href={done ? "/admin/login" : retry.href}>{done ? "Go to sign in" : retry.label}</TextLink>
        </p>
      </div>
    );
  }
  return (
    <>
      <Title title={title} text={text} />
      <form
        method="post" // never put what was typed into the address
        className="mt-8 space-y-5"
        onSubmit={(e) => {
          e.preventDefault();
          const form = new FormData(e.currentTarget);
          const password = form.get("password");
          if (password !== form.get("confirm")) return setMismatch(true);
          setMismatch(false);
          void submit(async () => {
            await api.post(endpoint, { token, password }, { auth: false });
            setDone(true);
          });
        }}
      >
        <PasswordInput label="New password" name="password" autoComplete="new-password" required minLength={10} errors={errors} />
        <PasswordInput label="Repeat the new password" name="confirm" autoComplete="new-password" required errors={mismatch ? { confirm: "The two passwords don't match" } : {}} />
        <FormError>{formError}</FormError>
        <Button type="submit" busy={busy} className="w-full">
          Save password
        </Button>
      </form>
    </>
  );
}
