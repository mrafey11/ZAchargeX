"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useRef, useState } from "react";
import {
  CalendarClock, Check, CircleDot, FilePen, FileText, Mail, MapPin, MessageSquareText, Pencil, RefreshCw, Sparkles, UserCheck, UserRound, UserRoundCheck, type LucideIcon,
} from "lucide-react";
import { api } from "@/lib/admin/api";
import { dateOf, dateTime, day, today } from "@/lib/admin/format";
import { useAction, useAssignable, usePackages, useRecord } from "@/lib/admin/hooks";
import { chargerLabel, LEAD_STATUSES, NOT_SPECIFIED, options, packageLabel, sourceLabel } from "@/lib/admin/labels";
import type { LeadDetail } from "@/lib/admin/types";
import { SentEmailRow } from "../DocumentView";
import { ConfirmDialog } from "../feedback";
import { FormError, Input, Select, Textarea } from "../form";
import { LinkedDocuments, LinkedRows } from "../linked";
import { BackLink, Badge, Button, ButtonLink, Card, Details, EmailLink, Loaded, PageHeader, PhoneLink } from "../ui";

// Downloaded when it is first opened.
const LeadDialog = dynamic(() => import("../LeadDialog"));

export default function LeadPage() {
  const { id } = useParams<{ id: string }>();
  const lead = useRecord<LeadDetail>(`/leads/${id}`);
  return (
    <>
      <BackLink href="/admin/leads">All leads</BackLink>
      <Loaded result={lead}>{(l) => <LeadView lead={l} />}</Loaded>
    </>
  );
}

function LeadView({ lead }: { lead: LeadDetail }) {
  const router = useRouter();
  const [open, setOpen] = useState<"edit" | "convert" | null>(null);
  const staff = useAssignable();
  const packages = usePackages();
  const change = useAction((body: Record<string, unknown>) => api.patch(`/leads/${lead.id}`, body), { success: "Lead updated", toastErrors: true });
  const convert = useAction(() => api.post<{ customerId: string }>(`/leads/${lead.id}/convert`), {
    success: "Converted to a customer",
    toastErrors: true,
    onDone: ({ customerId }) => {
      setOpen(null);
      router.push(`/admin/customers/${customerId}`);
    },
  });
  // Someone assigned earlier may have been disabled since; keep showing their name.
  const people = [...(staff.data ?? [])];
  if (lead.assignedTo && !people.some((p) => p.id === lead.assignedTo)) people.push({ id: lead.assignedTo, fullName: lead.assignedName ?? "Former staff" });

  return (
    <>
      <PageHeader
        title={lead.name}
        text={
          <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <Badge value={lead.status} />
            <span>
              {lead.campaignTitle ? (
                <>
                  Campaign:{" "}
                  <Link href={`/admin/campaigns/${lead.campaignId}`} className="text-leaf underline">
                    {lead.campaignTitle}
                  </Link>
                </>
              ) : (
                sourceLabel(lead.source)
              )}
              , {dateTime(lead.createdAt)}
            </span>
          </span>
        }
      >
        <Button variant="outline" icon={Pencil} onClick={() => setOpen("edit")}>
          Edit
        </Button>
        <ButtonLink variant="outline" href={`/admin/quotations/new?leadId=${lead.id}`} icon={FileText}>
          New quotation
        </ButtonLink>
        <ButtonLink variant="outline" href={`/admin/quotations/new?type=site_visit&leadId=${lead.id}`} icon={MapPin}>
          Site visit quotation
        </ButtonLink>
        {lead.customerId ? (
          <ButtonLink href={`/admin/customers/${lead.customerId}`} icon={UserRound}>
            Open customer
          </ButtonLink>
        ) : (
          <Button icon={UserCheck} onClick={() => setOpen("convert")}>
            Convert to customer
          </Button>
        )}
      </PageHeader>

      {(lead.otherEnquiries.length > 0 || (lead.knownCustomer && !lead.customerId)) && (
        <p className="mb-5 flex flex-wrap items-center gap-x-2 rounded-2xl bg-pale px-5 py-3.5 font-medium">
          <RefreshCw className="h-4 w-4 text-leaf" />
          Repeat contact.
          {lead.otherEnquiries.length > 0 && ` ${lead.otherEnquiries.length} other ${lead.otherEnquiries.length === 1 ? "enquiry" : "enquiries"} from the same phone or email.`}
          {lead.knownCustomer && (
            <Link href={`/admin/customers/${lead.knownCustomer.id}`} className="font-semibold text-leaf underline">
              Already a customer: {lead.knownCustomer.name}
            </Link>
          )}
        </p>
      )}

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="grid grid-cols-1 gap-5">
          <Card title="Details">
            <Details
              items={[
                ["Phone", lead.phone && <PhoneLink key="p" phone={lead.phone} />],
                ["Email", lead.email && <EmailLink key="e" email={lead.email} />],
                ["Address", lead.address],
                ["City", lead.city],
                ["Car", lead.vehicleLabel || NOT_SPECIFIED],
                ["Charger type", chargerLabel(lead.chargerKw)],
                ["Package", packageLabel(lead.packageKey, packages.data?.packages)],
                ["Has a charger?", lead.chargerInterest],
                ...(lead.booking
                  ? ([
                      ["EV delivery date", day(lead.booking.deliveryDate)],
                      ["Booking reference", lead.booking.reference],
                    ] as [string, string][])
                  : []),
              ]}
            />
            {lead.message && (
              <div className="mt-6 rounded-2xl bg-mint p-4">
                <p className="text-sm text-muted">Message</p>
                <p className="mt-1 whitespace-pre-line break-words">{lead.message}</p>
              </div>
            )}
          </Card>
          <Activity lead={lead} />
        </div>

        <div className="grid grid-cols-1 gap-5">
          <Card className="space-y-4">
            <Select
              label="Status"
              name="status"
              value={lead.status}
              disabled={change.busy}
              onChange={(e) => change.run({ status: e.target.value })}
              options={options(LEAD_STATUSES)}
            />
            <Select
              label="Assigned to"
              name="assignedTo"
              value={lead.assignedTo ?? ""}
              disabled={change.busy}
              onChange={(e) => change.run({ assignedTo: e.target.value || null })}
              options={[{ value: "", label: "Nobody" }, ...people.map((s) => ({ value: s.id, label: s.fullName }))]}
            />
          </Card>
          <FollowUps lead={lead} />
          {lead.quotations.length > 0 && (
            <Card title="Quotations">
              <LinkedDocuments rows={lead.quotations} base="/admin/quotations" />
            </Card>
          )}
          {lead.otherEnquiries.length > 0 && (
            <Card title="Other enquiries">
              <LinkedRows
                rows={lead.otherEnquiries}
                href={(o) => `/admin/leads/${o.id}`}
                main={(o) => dateOf(o.createdAt)}
                sub={(o) => o.message || `${o.name}, ${sourceLabel(o.source).toLowerCase()}`}
                end={(o) => <Badge value={o.status} />}
              />
            </Card>
          )}
          {lead.emails.length > 0 && (
            <Card title="Notification email">
              <ul className="space-y-4">
                {lead.emails.map((e) => (
                  <SentEmailRow key={e.id} email={e} />
                ))}
              </ul>
            </Card>
          )}
        </div>
      </div>

      {open === "edit" && <LeadDialog lead={lead} onClose={() => setOpen(null)} />}
      {open === "convert" && (
        <ConfirmDialog
          title={lead.knownCustomer ? "Link to the existing customer?" : "Convert to a customer?"}
          text={
            lead.knownCustomer
              ? `${lead.knownCustomer.name} is already a customer with the same phone or email. This lead will be linked to them and marked as Won.`
              : `A customer record is created with the details of ${lead.name}, and the lead is marked as Won.`
          }
          action={lead.knownCustomer ? "Link customer" : "Convert"}
          busy={convert.busy}
          onConfirm={() => convert.run(undefined)}
          onClose={() => setOpen(null)}
        />
      )}
    </>
  );
}

const ACTIVITY_ICONS: Record<string, LucideIcon> = {
  created: Sparkles,
  note: MessageSquareText,
  status: CircleDot,
  assigned: UserRound,
  follow_up: CalendarClock,
  edited: FilePen,
  converted: UserRoundCheck,
  quotation: FileText,
  email: Mail,
};

function Activity({ lead }: { lead: LeadDetail }) {
  const form = useRef<HTMLFormElement>(null);
  const add = useAction((body: string) => api.post(`/leads/${lead.id}/notes`, { body }), { success: "Note added", onDone: () => form.current?.reset() });
  return (
    <Card title="Notes and history">
      <form
        ref={form}
        className="space-y-3"
        onSubmit={(e) => {
          e.preventDefault();
          add.run(String(new FormData(e.currentTarget).get("body")));
        }}
      >
        <Textarea label="Add a note" name="body" required maxLength={2000} placeholder="What was discussed?" errors={add.errors} />
        {!add.errors.body && <FormError>{add.formError}</FormError>}
        <Button type="submit" variant="dark" small busy={add.busy}>
          Save note
        </Button>
      </form>
      <ol className="mt-7 space-y-5">
        {lead.activities.map((a) => {
          const Icon = ACTIVITY_ICONS[a.kind] ?? CircleDot;
          return (
            <li key={a.id} className="flex gap-3.5">
              <span className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${a.kind === "note" ? "bg-lime" : "bg-mint text-leaf"}`}>
                <Icon className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <p className="whitespace-pre-line break-words">{a.body}</p>
                <p className="mt-0.5 text-sm text-muted">
                  {a.by ? `${a.by}, ` : ""}
                  {dateTime(a.at)}
                </p>
              </div>
            </li>
          );
        })}
      </ol>
    </Card>
  );
}

function FollowUps({ lead }: { lead: LeadDetail }) {
  const form = useRef<HTMLFormElement>(null);
  const add = useAction((body: Record<string, unknown>) => api.post(`/leads/${lead.id}/follow-ups`, body), { success: "Follow-up planned", onDone: () => form.current?.reset() });
  const complete = useAction((followUpId: string) => api.post(`/leads/${lead.id}/follow-ups/${followUpId}/complete`), { success: "Follow-up done", toastErrors: true });
  const open = lead.followUps.filter((f) => !f.completedAt);
  return (
    <Card title="Follow-ups">
      {open.length > 0 && (
        <ul className="mb-5 space-y-3">
          {open.map((f) => (
            <li key={f.id} className="flex items-start justify-between gap-3 rounded-2xl bg-mint p-3.5">
              <div className="min-w-0">
                <p className={`font-semibold ${f.dueOn <= today() ? "text-red-700" : ""}`}>
                  {f.dueOn === today() ? "Today" : day(f.dueOn)}
                  {f.dueOn < today() && " (overdue)"}
                </p>
                {f.note && <p className="break-words text-sm text-ink/75">{f.note}</p>}
              </div>
              <Button small variant="outline" icon={Check} disabled={complete.busy} onClick={() => complete.run(f.id)}>
                Done
              </Button>
            </li>
          ))}
        </ul>
      )}
      <form
        ref={form}
        className="space-y-3"
        onSubmit={(e) => {
          e.preventDefault();
          add.run(Object.fromEntries(new FormData(e.currentTarget)));
        }}
      >
        <Input label="Next follow-up" name="dueOn" type="date" required errors={add.errors} />
        <Input label="Reminder" name="note" optional maxLength={500} placeholder="Call about the survey" errors={add.errors} />
        <Button type="submit" variant="dark" small busy={add.busy}>
          Plan follow-up
        </Button>
      </form>
    </Card>
  );
}
