"use client";

import { useRef } from "react";
import { api } from "@/lib/admin/api";
import { sentence } from "@/lib/admin/format";
import { useAction, useMe } from "@/lib/admin/hooks";
import { FormError, PasswordInput } from "../form";
import { Button, Card, Details, PageHeader } from "../ui";

export default function AccountPage() {
  const { data: user } = useMe();
  const form = useRef<HTMLFormElement>(null);
  const save = useAction((body: Record<string, unknown>) => api.post("/auth/change-password", body), {
    success: "Your password has been changed",
    onDone: () => form.current?.reset(),
  });
  if (!user) return null;
  return (
    <>
      <PageHeader title="My account" />
      <div className="grid items-start gap-5 lg:grid-cols-2">
        <Card title="Your details">
          <Details
            items={[
              ["Name", user.fullName],
              ["Role", sentence(user.role)],
              ["Email", user.email],
            ]}
          />
          <p className="mt-6 text-sm text-muted">An admin can change these for you.</p>
        </Card>
        <Card title="Change password">
          <form
            ref={form}
            className="space-y-5"
            onSubmit={(e) => {
              e.preventDefault();
              const f = new FormData(e.currentTarget);
              save.run({ currentPassword: f.get("currentPassword"), newPassword: f.get("newPassword") });
            }}
          >
            <PasswordInput label="Current password" name="currentPassword" autoComplete="current-password" required errors={save.errors} />
            <PasswordInput label="New password" name="newPassword" autoComplete="new-password" required minLength={10} errors={save.errors} hint="At least 10 characters. You'll stay signed in here and be signed out elsewhere." />
            <FormError>{save.formError}</FormError>
            <Button type="submit" busy={save.busy}>
              Change password
            </Button>
          </form>
        </Card>
      </div>
    </>
  );
}
