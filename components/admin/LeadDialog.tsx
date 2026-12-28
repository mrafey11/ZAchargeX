"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/admin/api";
import { useAction, useCars } from "@/lib/admin/hooks";
import { NOT_SPECIFIED, options, SOURCE_OPTIONS } from "@/lib/admin/labels";
import type { LeadFields } from "@/lib/admin/types";
import { AREAS, CHARGER_INTERESTS, OTHER_VEHICLE } from "@/lib/booking";
import { Dialog } from "./feedback";
import { FormError, Input, Select, Textarea } from "./form";
import PackagePicker, { type Choice } from "./PackagePicker";
import { Button } from "./ui";

export const useAssignable = () =>
  useQuery({ queryKey: ["/users/assignable"], queryFn: ({ signal }) => api.get<{ id: string; fullName: string }[]>("/users/assignable", signal), staleTime: 60_000 });

/** Add a lead, add a booking taken by phone, or correct the details of an existing lead. */
export default function LeadDialog({ lead, booking = false, onClose }: { lead?: LeadFields; booking?: boolean; onClose: () => void }) {
  const router = useRouter();
  const staff = useAssignable();
  const cars = useCars();
  const [vehicle, setVehicle] = useState(lead?.vehicle ?? "");
  const [choice, setChoice] = useState<Choice>({ chargerKw: lead?.chargerKw ?? null, packageKey: lead?.packageKey ?? null });
  const save = useAction(
    async (body: Record<string, unknown>) => {
      if (lead) return (await api.patch<{ id: string }>(`/leads/${lead.id}`, body)).id;
      if (booking) return (await api.post<{ leadId: string }>("/bookings", body)).leadId;
      return (await api.post<{ id: string }>("/leads", body)).id;
    },
    {
      success: lead ? "Lead updated" : booking ? "Booking added" : "Lead added",
      onDone: (id) => {
        onClose();
        if (!lead) router.push(`/admin/leads/${id}`);
      },
    }
  );
  const vehicles = [
    { value: "", label: booking ? "Select the car" : NOT_SPECIFIED },
    ...(cars.data ?? []).flatMap((g) => g.vehicles.map((v) => ({ value: v, label: v, group: g.brand }))),
    { value: OTHER_VEHICLE, label: OTHER_VEHICLE },
  ];
  // An older record may hold a car that is no longer on the list.
  if (lead?.vehicle && !vehicles.some((v) => v.value === lead.vehicle)) vehicles.push({ value: lead.vehicle, label: lead.vehicle });

  return (
    <Dialog title={lead ? "Edit lead" : booking ? "Add a booking" : "Add a lead"} onClose={onClose} wide>
      <form
        className="grid gap-5 sm:grid-cols-2"
        noValidate={booking}
        onSubmit={(e) => {
          e.preventDefault();
          const f = new FormData(e.currentTarget);
          const text = (name: string) => String(f.get(name) ?? "");
          save.run({
            ...Object.fromEntries(["name", "source", "address", "chargerInterest", "message", ...(booking ? ["deliveryDate", "area"] : ["city"]), ...(lead ? [] : ["assignedTo"])].map((name) => [name, text(name)])),
            phone: text("phone").trim() || null,
            email: text("email").trim() || null,
            vehicle: vehicle || null,
            vehicleOther: vehicle === OTHER_VEHICLE ? text("vehicleOther") : "",
            ...choice,
          });
        }}
      >
        <Input label="Name" name="name" defaultValue={lead?.name} required maxLength={120} errors={save.errors} />
        <Select label="Source" name="source" defaultValue={lead?.source ?? "phone"} options={SOURCE_OPTIONS} errors={save.errors} />
        <Input label="Phone" name="phone" type="tel" defaultValue={lead?.phone ?? ""} placeholder="03XX XXXXXXX" errors={save.errors} hint="A phone number or an email is needed." />
        <Input label="Email" name="email" type="email" defaultValue={lead?.email ?? ""} errors={save.errors} />
        <Input label="Address" name="address" defaultValue={lead?.address} maxLength={400} optional errors={save.errors} />
        {booking ? (
          <Select label="Area" name="area" defaultValue="" options={[{ value: "", label: "Select the area" }, ...AREAS.map((a) => ({ value: a, label: a }))]} errors={save.errors} />
        ) : (
          <Input label="City" name="city" defaultValue={lead?.city} maxLength={80} optional errors={save.errors} />
        )}
        <Select label="Car" name="vehicle" value={vehicle} onChange={(e) => setVehicle(e.target.value)} options={vehicles} errors={save.errors} />
        {vehicle === OTHER_VEHICLE && <Input label="Which car?" name="vehicleOther" defaultValue={lead?.vehicleOther} maxLength={80} errors={save.errors} />}
        {booking && <Input label="EV delivery date" name="deliveryDate" type="date" errors={save.errors} />}
        <div className="sm:col-span-2">
          <PackagePicker value={choice} onChange={setChoice} required={booking} errors={save.errors} />
        </div>
        <Select label="Has a charger?" name="chargerInterest" defaultValue={lead?.chargerInterest ?? ""} options={interests(lead?.chargerInterest)} errors={save.errors} />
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
              {lead ? "Save changes" : booking ? "Add booking" : "Add lead"}
            </Button>
          </div>
        </div>
      </form>
    </Dialog>
  );
}

/** Keeps whatever an older lead says, even when it isn't one of today's choices. */
const interests = (current = "") => [
  { value: "", label: NOT_SPECIFIED },
  ...options([...CHARGER_INTERESTS, ...(current && !(CHARGER_INTERESTS as readonly string[]).includes(current) ? [current] : [])]),
];
