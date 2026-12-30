"use client";

import { useState } from "react";
import { Mail, UserPlus, Users } from "lucide-react";
import { api } from "@/lib/admin/api";
import { dateOf, sentence } from "@/lib/admin/format";
import { useAction, useMe } from "@/lib/admin/hooks";
import type { Role, Staff } from "@/lib/admin/types";
import { DataList, Filters, FilterSelect, useFilters, usePage } from "../data-list";
import { Dialog, useToast } from "../feedback";
import { FormError, Input, PasswordInput, Select } from "../form";
import { Badge, Button, PageHeader } from "../ui";

const ROLE_OPTIONS = [
  { value: "sales", label: "Sales: leads, customers, quotations, campaigns" },
  { value: "accounts", label: "Accounts: quotations, invoices, payments, expenses" },
  { value: "admin", label: "Admin: everything" },
];

export default function StaffPage() {
  const { all } = useFilters();
  const result = usePage<Staff>("/users", all);
  const [editing, setEditing] = useState<Staff | "new" | null>(null);
  return (
    <>
      <PageHeader title="Staff" text="People who can sign in to the CRM.">
        <Button icon={UserPlus} onClick={() => setEditing("new")}>
          Add staff
        </Button>
      </PageHeader>
      <Filters placeholder="Search name or email">
        <FilterSelect name="role" label="All roles" options={(["admin", "sales", "accounts"] as Role[]).map((r) => ({ value: r, label: sentence(r) }))} />
        <FilterSelect name="active" label="Any status" options={[{ value: "true", label: "Active" }, { value: "false", label: "Disabled" }]} />
      </Filters>
      <DataList
        result={result}
        onOpen={setEditing}
        columns={[
          { label: "Name", cell: (s) => s.fullName },
          { label: "Email", cell: (s) => s.email },
          { label: "Role", cell: (s) => sentence(s.role) },
          { label: "Status", cell: (s) => <Badge value={!s.isActive ? "disabled" : s.invited ? "pending" : "active"} label={s.isActive && s.invited ? "Invited" : undefined} /> },
          { label: "Added", cell: (s) => dateOf(s.createdAt), desktopOnly: true },
        ]}
        empty={{ icon: Users, title: "No staff yet" }}
      />
      {editing && <StaffDialog key={editing === "new" ? "new" : editing.id} staff={editing === "new" ? null : editing} onClose={() => setEditing(null)} />}
    </>
  );
}

type Invitation = Staff & { emailSent: boolean };

function StaffDialog({ staff, onClose }: { staff: Staff | null; onClose: () => void }) {
  const { data: me } = useMe();
  const isMe = staff?.id === me?.id;
  const toast = useToast();
  const invited = ({ email, emailSent }: Invitation) => {
    toast(emailSent ? `Invitation sent to ${email}` : `The invitation to ${email} could not be emailed. Open the account and send it again.`, emailSent ? "good" : "bad");
    onClose();
  };
  const add = useAction((body: Record<string, unknown>) => api.post<Invitation>("/users", body), { onDone: invited });
  const change = useAction((body: Record<string, unknown>) => api.patch(`/users/${staff?.id}`, body), { success: "Staff account updated", onDone: onClose });
  const again = useAction(() => api.post<Invitation>(`/users/${staff?.id}/invite`), { onDone: invited, toastErrors: true });
  const save = staff ? change : add;
  return (
    <Dialog title={staff ? staff.fullName : "Add staff"} onClose={onClose}>
      <form
        className="space-y-5"
        onSubmit={(e) => {
          e.preventDefault();
          const form = new FormData(e.currentTarget);
          const password = String(form.get("password") ?? "");
          save.run({
            fullName: form.get("fullName"),
            ...(staff ? {} : { email: form.get("email") }),
            ...(isMe ? {} : { role: form.get("role") }),
            ...(staff && !isMe ? { isActive: form.get("isActive") === "true" } : {}),
            ...(password ? { password } : {}),
          });
        }}
      >
        <Input label="Full name" name="fullName" defaultValue={staff?.fullName} required errors={save.errors} />
        {!staff && <Input label="Email" name="email" type="email" required errors={save.errors} hint="They get a link here to choose their own password, and sign in with this address." />}
        {!isMe && <Select label="Role" name="role" defaultValue={staff?.role ?? "sales"} options={ROLE_OPTIONS} errors={save.errors} />}
        {staff && !isMe && (
          <Select
            label="Account"
            name="isActive"
            defaultValue={String(staff.isActive)}
            options={[
              { value: "true", label: "Active" },
              { value: "false", label: "Disabled: can't sign in" },
            ]}
            errors={save.errors}
          />
        )}
        {staff?.invited && staff.isActive && (
          <div className="rounded-2xl bg-mint p-4">
            <p className="text-[15px]">{staff.fullName} hasn&apos;t chosen a password yet. The link in the invitation works for 7 days.</p>
            <Button small variant="outline" icon={Mail} className="mt-3" busy={again.busy} onClick={() => again.run(undefined)}>
              Send the invitation again
            </Button>
          </div>
        )}
        {staff && !staff.invited && !isMe && (
          <PasswordInput label="Set a new password" name="password" autoComplete="new-password" optional minLength={10} errors={save.errors} hint="Leave empty to keep the current one." />
        )}
        <FormError>{save.formError}</FormError>
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" busy={save.busy}>
            {staff ? "Save changes" : "Send invitation"}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
