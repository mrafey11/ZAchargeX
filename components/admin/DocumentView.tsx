"use client";

import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Check, Eye, FileDown, Mail, MessageCircle, RefreshCw } from "lucide-react";
import { api, getFile, saveFile } from "@/lib/admin/api";
import { dateTime, money } from "@/lib/admin/format";
import { useAction } from "@/lib/admin/hooks";
import { channelLabel, chargerLabel, documentLabel } from "@/lib/admin/labels";
import type { EmailLog, InvoiceDetail, QuotationDetail, Send, SentEmail } from "@/lib/admin/types";
import { TotalRows } from "./DocumentEditor";
import { Dialog, useToast } from "./feedback";
import { FormError, Input, Textarea } from "./form";
import { Button, Card, EmailBadge, Loaded } from "./ui";

export function DocumentItems({ doc, children }: { doc: QuotationDetail | InvoiceDetail; children?: React.ReactNode }) {
  const groups = doc.groups?.filter((g) => g.selected);
  return (
    <Card title={doc.packageName ? `${doc.packageName}, ${chargerLabel(doc.chargerKw)}` : documentLabel(doc)}>
      {doc.jobDescription && <p className="-mt-2 mb-5 whitespace-pre-line text-muted">{doc.jobDescription}</p>}
      {groups ? (
        <ul className="space-y-6">
          {groups.map((g, i) => (
            <li key={i}>
              <div className="flex items-start justify-between gap-5 rounded-xl bg-mint px-4 py-2.5 font-semibold">
                <p className="min-w-0 break-words">
                  {g.title}
                  {g.isAddon && <span className="font-normal text-muted"> (add-on)</span>}
                </p>
                <p className="shrink-0 tabular-nums">{money(g.price)}</p>
              </div>
              {g.sections.map((s, si) => (
                <div key={si} className="px-4 pt-3">
                  {s.title !== g.title && <p className="text-sm font-semibold text-muted">{s.title}</p>}
                  <ul className="mt-1 divide-y divide-ink/8">
                    {s.items.map((item, ii) => (
                      <li key={ii} className="flex flex-wrap justify-between gap-x-5 py-1.5 text-[15px]">
                        <span className="min-w-0 break-words">{item.description}</span>
                        <span className="text-muted">{[item.brand, [item.quantity, item.unit].filter(Boolean).join(" ")].filter(Boolean).join(", ")}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </li>
          ))}
        </ul>
      ) : (
        <ul className="divide-y divide-ink/8">
          {doc.items.map((i) => (
            <li key={i.id} className="flex items-start justify-between gap-5 py-3.5 first:pt-0">
              <div className="min-w-0">
                <p className="break-words font-medium">{i.description}</p>
                <p className="mt-0.5 text-sm text-muted">
                  {i.quantity} × {money(i.unitPrice)}
                  {i.discountPercent !== "0" && `, ${i.discountPercent}% discount`}
                  {i.taxPercent !== "0" && `, ${i.taxPercent}% tax`}
                </p>
              </div>
              <p className="shrink-0 font-semibold tabular-nums">{money(i.lineTotal)}</p>
            </li>
          ))}
        </ul>
      )}
      <TotalRows totals={doc} className="ml-auto mt-4 max-w-sm border-t border-ink/10 pt-4">
        {children}
      </TotalRows>
      {(doc.notes || doc.terms) && (
        <div className="mt-8 space-y-6 border-t border-ink/8 pt-6">
          {doc.notes && <TextBlock title="Notes" text={doc.notes} />}
          {doc.terms && <TextBlock title="Terms" text={doc.terms} />}
        </div>
      )}
    </Card>
  );
}

const TextBlock = ({ title, text }: { title: string; text: string }) => (
  <div>
    <p className="text-sm font-semibold">{title}</p>
    <p className="mt-1 whitespace-pre-line break-words text-[15px] text-muted">{text}</p>
  </div>
);

/** Shows the PDF in a window, with a button to save it. */
export function PdfButton({ path, number }: { path: string; number: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="outline" icon={Eye} onClick={() => setOpen(true)}>
        Preview PDF
      </Button>
      {open && <PdfDialog path={`${path}/pdf`} number={number} onClose={() => setOpen(false)} />}
    </>
  );
}

function PdfDialog({ path, number, onClose }: { path: string; number: string; onClose: () => void }) {
  const [url, setUrl] = useState<string>();
  // Never kept: the document may have changed since the last look.
  const file = useQuery({ queryKey: ["pdf", path], queryFn: ({ signal }) => getFile(path, signal), gcTime: 0, staleTime: 0, refetchOnWindowFocus: false });
  const blob = file.data?.blob;
  useEffect(() => {
    if (!blob) return;
    const next = URL.createObjectURL(blob);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the address must be released again when the window closes
    setUrl(next);
    return () => URL.revokeObjectURL(next);
  }, [blob]);
  return (
    <Dialog title={number} onClose={onClose} wide>
      <Loaded result={file}>
        {({ name, blob }) => (
          <>
            {url && <iframe src={url} title={`PDF of ${number}`} className="h-[70dvh] w-full rounded-xl border border-ink/10 bg-ink/5" />}
            <div className="mt-5 flex flex-wrap justify-end gap-2">
              {/* Phones often can't show a PDF inside a page. */}
              <a href={url} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center rounded-full border border-ink/15 px-5 text-sm font-semibold hover:border-ink/40">
                Open in a new tab
              </a>
              <Button icon={FileDown} onClick={() => saveFile(name, blob)}>
                Download
              </Button>
            </div>
          </>
        )}
      </Loaded>
    </Dialog>
  );
}

type Sendable = { path: string; number: string; clientEmail: string | null; clientPhone: string | null; warning?: React.ReactNode };

export const Warning = ({ children, className = "" }: { children: React.ReactNode; className?: string }) => (
  <p className={`rounded-2xl bg-amber-100 px-5 py-3.5 font-medium text-amber-900 ${className}`}>{children}</p>
);

/** "Send by Email" is the main button and "Send on WhatsApp" the second. `warning` is shown before either is sent. */
export function SendButtons({ path, number, clientEmail, clientPhone, warning, again }: Sendable & { again: boolean }) {
  const [open, setOpen] = useState<"email" | "whatsapp" | null>(null);
  const close = () => setOpen(null);
  return (
    <>
      <Button variant={again ? "outline" : "primary"} icon={Mail} onClick={() => setOpen("email")}>
        {again ? "Email again" : "Send by Email"}
      </Button>
      <Button variant="outline" icon={MessageCircle} onClick={() => setOpen("whatsapp")}>
        {again ? "WhatsApp again" : "Send on WhatsApp"}
      </Button>
      {open === "email" && <EmailDialog path={path} number={number} email={clientEmail} warning={warning} onClose={close} />}
      {open === "whatsapp" && <WhatsAppDialog path={path} number={number} phone={clientPhone} warning={warning} onClose={close} />}
    </>
  );
}

type Prepared = { token: string; message: string; whatsappUrl: string };

/** Opens WhatsApp with the message and a private PDF link. Marked as sent only once staff say it was. */
function WhatsAppDialog({ path, number, phone, warning, onClose }: { path: string; number: string; phone: string | null; warning?: React.ReactNode; onClose: () => void }) {
  const [ready, setReady] = useState<Prepared>();
  const [opened, setOpened] = useState(false);
  const prepare = useAction(() => api.post<Prepared>(`${path}/whatsapp`), { onDone: setReady });
  const confirm = useAction(() => api.post(`${path}/sent`, { channel: "whatsapp" }), { success: `${number} marked as sent on WhatsApp`, onDone: onClose });
  const withdraw = useAction((token: string) => api.post(`${path}/whatsapp/revoke`, { token }), { onDone: onClose, toastErrors: true });
  // Once WhatsApp was opened the message may have gone out, so just closing the window keeps the link working.
  const close = () => {
    if (ready && !opened) withdraw.run(ready.token);
    else onClose();
  };
  return (
    <Dialog title={`Send ${number} on WhatsApp`} onClose={close}>
      {!ready ? (
        <div className="space-y-5">
          {warning && <Warning>{warning}</Warning>}
          <p className="text-muted">
            {phone ? `Opens a WhatsApp chat with ${phone}.` : "This customer has no phone number, so you choose the chat in WhatsApp yourself."} The message includes a private link to the PDF that works for 30 days.
          </p>
          <FormError>{prepare.formError}</FormError>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button busy={prepare.busy} onClick={() => prepare.run(undefined)}>
              Prepare message
            </Button>
          </div>
        </div>
      ) : (
        <div className="space-y-5">
          <p className="max-h-60 overflow-y-auto whitespace-pre-line break-words rounded-2xl bg-mint p-4 text-[15px]">{ready.message}</p>
          <a
            href={ready.whatsappUrl}
            target="_blank"
            rel="noreferrer"
            onClick={() => setOpened(true)}
            className={`flex min-h-11 items-center justify-center gap-2 rounded-full px-5 text-sm font-semibold transition-colors ${opened ? "border border-ink/15 hover:border-ink/40" : "bg-lime hover:bg-ink hover:text-white"}`}
          >
            <MessageCircle className="h-4 w-4" /> {opened ? "Open WhatsApp again" : "Open WhatsApp"}
          </a>
          {opened && (
            <div className="border-t border-ink/10 pt-5">
              <p className="font-semibold">Did you send it?</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <Button icon={Check} busy={confirm.busy} onClick={() => confirm.run(undefined)}>
                  Yes, I sent it
                </Button>
                <Button variant="outline" busy={withdraw.busy} onClick={() => withdraw.run(ready.token)}>
                  No, not sent
                </Button>
              </div>
            </div>
          )}
          <FormError>{confirm.formError}</FormError>
        </div>
      )}
    </Dialog>
  );
}

/** Emails the PDF. The document is marked as sent even if the mail server fails, and the email can be sent again. */
function EmailDialog({ path, number, email, warning, onClose }: { path: string; number: string; email: string | null; warning?: React.ReactNode; onClose: () => void }) {
  const toast = useToast();
  const send = useAction((body: Record<string, unknown>) => api.post<{ emailSent: boolean }>(`${path}/send`, body), {
    onDone: ({ emailSent }) => {
      toast(emailSent ? `${number} sent` : "The email could not be sent. The reason is under Emails, where you can send it again.", emailSent ? "good" : "bad");
      onClose();
    },
  });
  return (
    <Dialog title={`Email ${number}`} onClose={onClose}>
      <form
        className="space-y-5"
        onSubmit={(e) => {
          e.preventDefault();
          send.run(Object.fromEntries(new FormData(e.currentTarget)));
        }}
      >
        {warning && <Warning>{warning}</Warning>}
        <Input label="To" name="to" type="email" required defaultValue={email ?? ""} errors={send.errors} />
        <Textarea label="Message" name="message" rows={5} optional maxLength={2000} errors={send.errors} hint="Leave empty for a short standard message. The PDF is attached." />
        <FormError>{send.formError}</FormError>
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" busy={send.busy}>
            Send email
          </Button>
        </div>
      </form>
    </Dialog>
  );
}

/** Every time it was sent: how, when and by whom. */
export function SendsCard({ sends }: { sends: Send[] }) {
  if (!sends.length) return null;
  return (
    <Card title="Sent">
      <ul className="space-y-3.5">
        {sends.map((s) => (
          <li key={s.id}>
            <p className="break-words font-medium">
              {channelLabel(s.channel)}
              {s.recipient && <span className="font-normal text-muted"> to {s.recipient}</span>}
            </p>
            <p className="text-sm text-muted">
              {dateTime(s.at)}
              {s.by && `, by ${s.by}`}
            </p>
          </li>
        ))}
      </ul>
    </Card>
  );
}

export function EmailsCard({ emails }: { emails: SentEmail[] }) {
  if (!emails.length) return null;
  return (
    <Card title="Email delivery">
      <ul className="space-y-4">
        {emails.map((e) => (
          <SentEmailRow key={e.id} email={e} />
        ))}
      </ul>
    </Card>
  );
}

export function SentEmailRow({ email }: { email: SentEmail }) {
  const resend = useAction(() => api.post<EmailLog>(`/notifications/${email.id}/resend`), {
    success: (r) => (r.status === "sent" ? "Email sent" : undefined),
    toastErrors: true,
  });
  return (
    <li>
      <div className="flex items-center justify-between gap-3">
        <p className="min-w-0 truncate text-sm">{email.to}</p>
        <EmailBadge status={email.status} />
      </div>
      <p className="mt-1 text-sm text-muted">{email.sentAt ? `Sent ${dateTime(email.sentAt)}` : `Created ${dateTime(email.createdAt)}`}</p>
      {email.status === "failed" && <p className="mt-1 break-words text-sm text-red-700">{email.error}</p>}
      {(email.status === "failed" || email.status === "sent") && (
        <Button small variant="outline" icon={RefreshCw} className="mt-3" busy={resend.busy} onClick={() => resend.run(undefined)}>
          Send again
        </Button>
      )}
    </li>
  );
}
