"use client";

import { useParams, useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { api } from "@/lib/admin/api";
import { localInput } from "@/lib/admin/format";
import { useAction, useFreshKey, useRecord } from "@/lib/admin/hooks";
import { PLACEMENT_OPTIONS } from "@/lib/admin/labels";
import type { Campaign, Placement } from "@/lib/admin/types";
import { FormError, Input, Select, Textarea } from "../form";
import { BackLink, Button, ButtonLink, Card, Loaded, PageHeader } from "../ui";

const WHERE: Record<Placement, string> = {
  top_banner: "A slim strip above the menu on every page. It shows the title and the button only.",
  homepage_section: "A large panel on the homepage, below the first screen.",
  popup: "Opens once per visit after a few seconds. It never covers the booking form.",
};

export function NewCampaignPage() {
  const fresh = useFreshKey();
  return (
    <>
      <BackLink href="/admin/campaigns">All campaigns</BackLink>
      <PageHeader title="New campaign" />
      <CampaignForm key={fresh} />
    </>
  );
}

export function EditCampaignPage() {
  const { id } = useParams<{ id: string }>();
  const fresh = useFreshKey();
  const campaign = useRecord<Campaign>(`/campaigns/${id}`);
  return (
    <>
      <BackLink href={`/admin/campaigns/${id}`}>Back to the campaign</BackLink>
      <PageHeader title="Edit campaign" />
      <Loaded result={campaign}>
        {(c) => (c.status === "ended" ? <p className="rounded-2xl bg-ink/8 px-5 py-3.5">This campaign has ended, so it can&apos;t be changed. Create a new one instead.</p> : <CampaignForm key={fresh} campaign={c} />)}
      </Loaded>
    </>
  );
}

function CampaignForm({ campaign }: { campaign?: Campaign }) {
  const router = useRouter();
  const [placement, setPlacement] = useState<Placement>(campaign?.placement ?? "homepage_section");
  const [now] = useState(() => Date.now());
  // Set once a new campaign is stored: if its image is then refused, trying again updates it instead of adding a second one.
  const created = useRef<string | null>(null);

  const save = useAction(
    async ({ form, publish }: { form: FormData; publish: boolean }) => {
      const image = form.get("image");
      const removeImage = form.get("removeImage") === "on";
      form.delete("image");
      form.delete("removeImage");
      const { slug, ...fields } = Object.fromEntries(form) as Record<string, string>;
      const id = campaign?.id ?? created.current;
      const saved = id ? await api.patch<Campaign>(`/campaigns/${id}`, fields) : await api.post<Campaign>("/campaigns", { ...fields, slug });
      if (!campaign) created.current = saved.id;
      if (image instanceof File && image.size) {
        const upload = new FormData();
        upload.set("image", image);
        await api.post(`/campaigns/${saved.id}/image`, upload);
      } else if (removeImage) await api.post(`/campaigns/${saved.id}/image/remove`);
      return publish ? api.post<Campaign>(`/campaigns/${saved.id}/status`, { status: "published" }) : saved;
    },
    {
      success: (c) => (campaign ? "Campaign saved" : c.status === "draft" ? "Saved as a draft" : c.status === "scheduled" ? "Campaign scheduled" : "Campaign is live"),
      onDone: (c) => router.push(`/admin/campaigns/${c.id}`),
    }
  );
  const { errors } = save;

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const button = (e.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
        save.run({ form: new FormData(e.currentTarget), publish: button?.value === "publish" });
      }}
    >
      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_24rem]">
        <Card title="What it says">
          <div className="grid gap-5">
            <Input label="Title" name="title" required minLength={3} maxLength={120} defaultValue={campaign?.title} errors={errors} />
            <Textarea label="Text" name="body" optional rows={6} maxLength={3000} defaultValue={campaign?.body} errors={errors} hint="Don't mention amounts of money, because the website never shows prices. “10% off” is fine." />
            <Input label="Button text" name="buttonText" required maxLength={40} defaultValue={campaign?.buttonText ?? "Find out more"} errors={errors} className="sm:max-w-72" />
            <div>
              {campaign?.imageUrl && (
                <div className="mb-4">
                  {/* eslint-disable-next-line @next/next/no-img-element -- served by the storage host */}
                  <img src={campaign.imageUrl} alt="Current campaign image" className="aspect-[16/10] w-full max-w-xs rounded-2xl object-cover" />
                  <label className="mt-3 flex items-center gap-2.5 text-sm font-medium">
                    <input type="checkbox" name="removeImage" className="h-4 w-4 accent-leaf" /> Remove this image
                  </label>
                </div>
              )}
              <Input
                label={campaign?.imageUrl ? "Replace the image" : "Image"}
                name="image"
                type="file"
                optional
                accept="image/jpeg,image/png,image/webp"
                errors={errors}
                hint="JPG, PNG or WebP, up to 5 MB. A wide picture works best."
                className="[&_input]:py-1.5 [&_input]:file:mr-3 [&_input]:file:h-8 [&_input]:file:rounded-full [&_input]:file:border-0 [&_input]:file:bg-pale [&_input]:file:px-4 [&_input]:file:text-sm [&_input]:file:font-semibold"
              />
            </div>
          </div>
        </Card>
        <Card title="Where and when">
          <div className="grid gap-5">
            <Select label="Show it as" name="placement" value={placement} onChange={(e) => setPlacement(e.target.value as Placement)} options={PLACEMENT_OPTIONS} errors={errors} hint={WHERE[placement]} />
            <Input label="Starts" name="startsAt" type="datetime-local" required defaultValue={localInput(campaign?.startsAt ?? now)} errors={errors} />
            <Input label="Ends" name="endsAt" type="datetime-local" required defaultValue={localInput(campaign?.endsAt ?? now + 14 * 86_400_000)} errors={errors} hint="Pakistan time." />
            {!campaign && <Input label="Page address" name="slug" optional maxLength={80} placeholder="winter-offer" errors={errors} hint="The part after /c/ in the link. Made from the title if you leave it empty, and it can't change later." />}
          </div>
        </Card>
      </div>
      <div className="mt-5 space-y-5">
        <FormError>{save.formError}</FormError>
        <div className="flex flex-wrap justify-end gap-2">
          <ButtonLink variant="ghost" href={campaign ? `/admin/campaigns/${campaign.id}` : "/admin/campaigns"}>
            Cancel
          </ButtonLink>
          {campaign ? (
            <Button type="submit" busy={save.busy}>
              Save changes
            </Button>
          ) : (
            <>
              <Button type="submit" variant="outline" value="draft" disabled={save.busy}>
                Save as draft
              </Button>
              <Button type="submit" value="publish" busy={save.busy}>
                Save and publish
              </Button>
            </>
          )}
        </div>
      </div>
    </form>
  );
}
