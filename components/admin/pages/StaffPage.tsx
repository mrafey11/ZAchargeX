"use client";

import { useState } from "react";
import { UserPlus, Users } from "lucide-react";
import { api } from "@/lib/admin/api";
import { dateOf, sentence } from "@/lib/admin/format";
import { useAction, useMe } from "@/lib/admin/hooks";
import type { Role, Staff } from "@/lib/admin/types";
import { DataList, Filters, FilterSelect, useFilters, usePage } from "../data-list";
import { Dialog } from "../feedback";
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
          { label: "Status", cell: (s) => <Badge value={s.isActive ? "active" : "disabled"} /> },
          { label: "Added", cell: (s) => dateOf(s.createdAt), desktopOnly: true },
        ]}
        empty={{ icon: Users, title: "No staff yet" }}
      />
      {editing && <StaffDialog key={editing === "new" ? "new" : editing.id} staff={editing === "new" ? null : editing} onClose={() => setEditing(null)} />}
    </>
  );
}

function StaffDialog({ staff, onClose }: { staff: Staff | null; onClose: () => void }) {
  const { data: me } = useMe();
  const isMe = staff?.id === me?.id;
  const save = useAction((body: Record<string, unknown>) => (staff ? api.patch(`/users/${staff.id}`, body) : api.post("/users", body)), {
    success: staff ? "Staff account updated" : "Staff account created",
    onDone: onClose,
  });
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
            ...(password || !staff ? { password } : {}),
          });
        }}
      >
        <Input label="Full name" name="fullName" defaultValue={staff?.fullName} required errors={save.errors} />
        {!staff && <Input label="Email" name="email" type="email" required errors={save.errors} hint="They sign in with this." />}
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
        {!isMe && (
          <PasswordInput
            label={staff ? "Set a new password" : "First password"}
            name="password"
            autoComplete="new-password"
            optional={!!staff}
            required={!staff}
            minLength={10}
            errors={save.errors}
            hint={staff ? "Leave empty to keep the current one." : "At least 10 characters. They can change it under My account."}
          />
        )}
        <FormError>{save.formError}</FormError>
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" busy={save.busy}>
            {staff ? "Save changes" : "Create account"}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
