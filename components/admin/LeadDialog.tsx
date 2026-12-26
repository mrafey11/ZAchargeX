"use client";

import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/admin/api";
import { useAction } from "@/lib/admin/hooks";
import { SOURCE_OPTIONS } from "@/lib/admin/labels";
import type { LeadDetail, LeadFields } from "@/lib/admin/types";
import { CHARGER_INTERESTS } from "@/lib/booking";
import { Dialog } from "./feedback";
import { FormError, Input, Select, Textarea } from "./form";
import { Button } from "./ui";

export const useAssignable = () =>
  useQuery({ queryKey: ["/users/assignable"], queryFn: ({ signal }) => api.get<{ id: string; fullName: string }[]>("/users/assignable", signal), staleTime: 60_000 });

/** Add a lead, or correct the details of an existing one. */
export default function LeadDialog({ lead, onClose }: { lead?: LeadFields; onClose: () => void }) {
  const router = useRouter();
  const staff = useAssignable();
  const save = useAction((body: Record<string, unknown>) => (lead ? api.patch<LeadDetail>(`/leads/${lead.id}`, body) : api.post<LeadDetail>("/leads", body)), {
    success: lead ? "Lead updated" : "Lead added",
    onDone: (saved) => {
      onClose();
      if (!lead) router.push(`/admin/leads/${saved.id}`);
    },
  });
  return (
    <Dialog title={lead ? "Edit lead" : "Add a lead"} onClose={onClose} wide>
      <form
        className="grid gap-5 sm:grid-cols-2"
        onSubmit={(e) => {
          e.preventDefault();
          const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
          save.run({ ...f, phone: f.phone.trim() || null, email: f.email.trim() || null });
        }}
      >
        <Input label="Name" name="name" defaultValue={lead?.name} required maxLength={120} errors={save.errors} />
        <Select label="Source" name="source" defaultValue={lead?.source ?? "phone"} options={SOURCE_OPTIONS} errors={save.errors} />
        <Input label="Phone" name="phone" type="tel" defaultValue={lead?.phone ?? ""} placeholder="03XX XXXXXXX" errors={save.errors} hint="A phone number or an email is needed." />
        <Input label="Email" name="email" type="email" defaultValue={lead?.email ?? ""} errors={save.errors} />
        <Input label="Address" name="address" defaultValue={lead?.address} maxLength={400} optional errors={save.errors} />
        <Input label="City" name="city" defaultValue={lead?.city} maxLength={80} optional errors={save.errors} />
        <Input label="Charger interest" name="chargerInterest" defaultValue={lead?.chargerInterest} maxLength={120} list="charger-interests" optional errors={save.errors} />
        <datalist id="charger-interests">
          {CHARGER_INTERESTS.map((c) => (
            <option key={c} value={c} />
          ))}
        </datalist>
        {!lead && (
          <Select
            label="Assigned to"
            name="assignedTo"
            defaultValue=""
            options={[{ value: "", label: "Nobody yet" }, ...(staff.data ?? []).map((s) => ({ value: s.id, label: s.fullName }))]}
            errors={save.errors}
          />
        )}
        <Textarea label="Message" name="message" defaultValue={lead?.message} maxLength={2000} optional className="sm:col-span-2" errors={save.errors} />
        <div className="space-y-5 sm:col-span-2">
          <FormError>{save.formError}</FormError>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" busy={save.busy}>
              {lead ? "Save changes" : "Add lead"}
            </Button>
          </div>
        </div>
      </form>
    </Dialog>
  );
}
