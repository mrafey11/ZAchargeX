"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { CircleStop, Copy, ExternalLink, Pause, Pencil, Play, Users } from "lucide-react";
import { api } from "@/lib/admin/api";
import { dateTime } from "@/lib/admin/format";
import { useAction, useRecord } from "@/lib/admin/hooks";
import { placementLabel } from "@/lib/admin/labels";
import type { Campaign, Lead } from "@/lib/admin/types";
import { usePage } from "../data-list";
import { ConfirmDialog, useToast } from "../feedback";
import { LinkedRows } from "../linked";
import { BackLink, Badge, Button, ButtonLink, Card, Details, EmptyState, ErrorState, Loaded, PageHeader, Skeleton, Stat } from "../ui";

export default function CampaignPage() {
  const { id } = useParams<{ id: string }>();
  const campaign = useRecord<Campaign>(`/campaigns/${id}`);
  return (
    <>
      <BackLink href="/admin/campaigns">All campaigns</BackLink>
      <Loaded result={campaign}>{(c) => <CampaignView campaign={c} />}</Loaded>
    </>
  );
}

const DONE = { published: "Campaign published", paused: "Campaign paused", ended: "Campaign ended" };
const share = (part: number, whole: number) => (whole ? `${Math.round((part / whole) * 100)}%` : null);

function CampaignView({ campaign: c }: { campaign: Campaign }) {
  const [ending, setEnding] = useState(false);
  const toast = useToast();
  const setStatus = useAction((status: keyof typeof DONE) => api.post(`/campaigns/${c.id}/status`, { status }).then(() => status), {
    success: (status) => DONE[status],
    onDone: () => setEnding(false),
    toastErrors: true,
  });
  const running = c.status === "active" || c.status === "scheduled";
  const { views, clicks, leads, conversions } = c.stats;
  return (
    <>
      <PageHeader
        title={c.title}
        text={
          <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <Badge value={c.status} /> {placementLabel(c.placement)}
          </span>
        }
      >
        {c.status !== "ended" && (
          <ButtonLink variant="outline" icon={Pencil} href={`/admin/campaigns/${c.id}/edit`}>
            Edit
          </ButtonLink>
        )}
        {running && (
          <Button variant="outline" icon={Pause} busy={setStatus.busy} onClick={() => setStatus.run("paused")}>
            Pause
          </Button>
        )}
        {(c.status === "draft" || c.status === "paused") && (
          <Button icon={Play} busy={setStatus.busy} onClick={() => setStatus.run("published")}>
            {c.status === "draft" ? "Publish" : "Resume"}
          </Button>
        )}
        {c.status !== "ended" && (
          <Button variant="danger" icon={CircleStop} onClick={() => setEnding(true)}>
            End
          </Button>
        )}
      </PageHeader>

      <div className="grid grid-cols-2 gap-3 md:gap-5 xl:grid-cols-4">
        <Stat label="Views" value={String(views)} note="People who saw it, once a day each" />
        <Stat label="Clicks" value={String(clicks)} note={share(clicks, views) ? `${share(clicks, views)} of views` : "On the button"} />
        <Stat label="Leads" value={String(leads)} note="Forms sent" href={`/admin/leads?campaignId=${c.id}`} />
        <Stat label="Won" value={String(conversions)} note={share(conversions, leads) ? `${share(conversions, leads)} of leads` : "Leads that became customers"} />
      </div>

      <div className="mt-5 grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_24rem]">
        <Enquirers campaign={c} />
        <div className="grid grid-cols-1 gap-5">
          <Card title="Schedule">
            <Details
              narrow
              items={[
                ["Starts", dateTime(c.startsAt)],
                ["Ends", dateTime(c.endsAt)],
              ]}
            />
          </Card>
          <Card title="Its page">
            <p className="break-all text-sm font-medium">{c.url}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Button
                small
                variant="outline"
                icon={Copy}
                onClick={() =>
                  navigator.clipboard.writeText(c.url).then(
                    () => toast("Link copied"),
                    () => toast("The link couldn't be copied. Select it and copy it by hand.", "bad")
                  )
                }
              >
                Copy link
              </Button>
              {c.status === "active" && (
                <a href={c.url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-9 items-center gap-2 rounded-full px-4 text-sm font-semibold text-ink/70 hover:bg-mint hover:text-ink">
                  <ExternalLink className="h-4 w-4" /> Open page
                </a>
              )}
            </div>
            {c.status !== "active" && <p className="mt-3 text-sm text-muted">Visitors can open it only while the campaign is running.</p>}
          </Card>
          <Card title="What visitors see">
            {c.imageUrl && (
              // eslint-disable-next-line @next/next/no-img-element -- served by the storage host
              <img src={c.imageUrl} alt="" className="mb-4 aspect-[16/10] w-full rounded-2xl object-cover" />
            )}
            <p className="break-words text-lg font-semibold">{c.title}</p>
            {c.body && <p className="mt-2 whitespace-pre-line break-words text-muted">{c.body}</p>}
            <p className="mt-4 inline-flex rounded-full bg-lime px-4 py-2 text-sm font-semibold">{c.buttonText}</p>
          </Card>
        </div>
      </div>

      {ending && (
        <ConfirmDialog
          title="End this campaign?"
          text="It leaves the website straight away and can't be started again. Its leads and results stay here. Pause it instead if you may want it back."
          action="End campaign"
          danger
          busy={setStatus.busy}
          onConfirm={() => setStatus.run("ended")}
          onClose={() => setEnding(false)}
        />
      )}
    </>
  );
}

function Enquirers({ campaign: c }: { campaign: Campaign }) {
  const { data: page, error, refetch } = usePage<Lead>("/leads", { campaignId: c.id, pageSize: "20" });
  return (
    <Card title="People who enquired">
      {page ? (
        page.data.length ? (
          <>
            <LinkedRows
              rows={page.data}
              href={(l) => `/admin/leads/${l.id}`}
              main={(l) => l.name}
              sub={(l) => `${l.phone ?? l.email}, ${dateTime(l.createdAt)}`}
              end={(l) => <Badge value={l.status} />}
            />
            {page.total > page.data.length && (
              <Link href={`/admin/leads?campaignId=${c.id}`} className="mt-4 inline-block text-sm font-semibold text-leaf underline">
                See all {page.total}
              </Link>
            )}
          </>
        ) : (
          <EmptyState icon={Users} title="Nobody yet" text="People who fill in the form on the campaign page are listed here." />
        )
      ) : error ? (
        <ErrorState error={error} onRetry={() => void refetch()} />
      ) : (
        <Skeleton className="h-40" />
      )}
    </Card>
  );
}
