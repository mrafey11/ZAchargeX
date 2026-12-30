"use client";

import { useState } from "react";
import { Pencil, Plus } from "lucide-react";
import { api, type FieldErrors } from "@/lib/admin/api";
import { money } from "@/lib/admin/format";
import { useAction, usePackages } from "@/lib/admin/hooks";
import { chargerLabel } from "@/lib/admin/labels";
import type { PackageInfo, Packages, PackageVersion, PriceGroup } from "@/lib/admin/types";
import { Dialog } from "../feedback";
import { Check, FormError, Input, Select, Textarea } from "../form";
import { SectionsEditor } from "../PackageContentEditor";
import { Badge, Button, Card, Loaded, PageHeader } from "../ui";

type Editing = { info: PackageInfo } | { version: PackageVersion } | { group: PriceGroup | null } | null;

export default function PackagesPage() {
  const result = usePackages();
  return (
    <>
      <PageHeader title="Packages" text="What fills in new quotations and invoices. Changes here never alter documents that already exist. Site visits are quoted separately, with their price in Settings." />
      <Loaded result={result}>{(data) => <PackagesView data={data} />}</Loaded>
    </>
  );
}

const State = ({ on }: { on: boolean }) => <Badge value={on ? "on" : "off"} label={on ? "Active" : "Inactive"} />;

function PackagesView({ data }: { data: Packages }) {
  const [charger, setCharger] = useState(data.chargers[0]);
  const [editing, setEditing] = useState<Editing>(null);
  const close = () => setEditing(null);
  const groups = data.groups.filter((g) => g.chargerKw === charger);
  return (
    <div className="grid grid-cols-1 gap-5">
      <Card title="Names">
        <p className="-mt-3 mb-4 text-sm text-muted">Shown on the website, which picks up changes within about an hour.</p>
        <ul className="divide-y divide-ink/8">
          {data.packages.map((p) => (
            <li key={p.key} className="flex flex-wrap items-center justify-between gap-3 py-3.5 first:pt-0 last:pb-0">
              <div className="min-w-0">
                <p className="flex flex-wrap items-center gap-2 font-semibold">
                  {p.name} <State on={p.isActive} />
                </p>
                <p className="text-sm text-muted">{p.bestFor}</p>
              </div>
              <Button small variant="outline" icon={Pencil} onClick={() => setEditing({ info: p })}>
                Edit<span className="sr-only"> {p.name}</span>
              </Button>
            </li>
          ))}
        </ul>
      </Card>

      <div role="group" aria-label="Charger type" className="mt-3 flex gap-2">
        {data.chargers.map((kw) => (
          <Button key={kw} variant={kw === charger ? "dark" : "outline"} aria-pressed={kw === charger} onClick={() => setCharger(kw)}>
            {chargerLabel(kw)}
          </Button>
        ))}
      </div>

      <div className="grid items-stretch gap-5 xl:grid-cols-3">
        {data.versions
          .filter((v) => v.chargerKw === charger)
          .sort((a, b) => order(data, a) - order(data, b))
          .map((v) => (
            <Card key={v.id} className="flex flex-col">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <h2 className="text-lg font-semibold">{nameOf(data, v)}</h2>
                <State on={v.isActive} />
              </div>
              {v.incomplete && <p className="mt-3 rounded-xl bg-amber-100 px-3.5 py-2.5 text-sm font-medium text-amber-900">Not ready: {v.incomplete}.</p>}
              {v.blanks.length > 0 && <p className="mt-3 rounded-xl bg-amber-100 px-3.5 py-2.5 text-sm font-medium text-amber-900">Drafts only. Fill in the ____ in the price groups below: {v.blanks.join("; ")}.</p>}
              <p className="mt-3 text-sm text-muted">{v.jobDescription || "No job description yet."}</p>
              <ul className="mb-5 mt-4 space-y-2 text-[15px]">
                {v.groups.map((l) => {
                  const g = groups.find((x) => x.id === l.groupId);
                  return (
                    g && (
                      <li key={l.groupId} className="flex justify-between gap-4">
                        <span>
                          {g.title}
                          {l.isAddon && <span className="text-muted"> (add-on, {l.onByDefault ? "on" : "off"})</span>}
                        </span>
                        <span className="shrink-0 tabular-nums">{money(g.price)}</span>
                      </li>
                    )
                  );
                })}
              </ul>
              <Button small variant="outline" icon={Pencil} className="mt-auto self-start" onClick={() => setEditing({ version: v })}>
                Edit<span className="sr-only"> {nameOf(data, v)}</span>
              </Button>
            </Card>
          ))}
      </div>

      <Card
        title={`Price groups for ${chargerLabel(charger)}`}
        action={
          <Button small variant="outline" icon={Plus} onClick={() => setEditing({ group: null })}>
            Add price group
          </Button>
        }
      >
        <p className="-mt-3 mb-4 text-sm text-muted">Each group has one price. Changing it updates every {chargerLabel(charger)} package that uses it.</p>
        <ul className="divide-y divide-ink/8">
          {groups.map((g) => (
            <li key={g.id} className="flex flex-wrap items-center justify-between gap-3 py-3.5 last:pb-0">
              <div className="min-w-0 flex-1">
                <p className="font-semibold">{g.title}</p>
                <p className="text-sm text-muted">{g.sections.flatMap((s) => s.items.map((i) => i.description)).join(", ") || "No items yet"}</p>
              </div>
              <span className="font-semibold tabular-nums">{money(g.price)}</span>
              <Button small variant="outline" icon={Pencil} onClick={() => setEditing({ group: g })}>
                Edit<span className="sr-only"> {g.title}</span>
              </Button>
            </li>
          ))}
        </ul>
      </Card>

      {editing && "info" in editing && <NameDialog info={editing.info} onClose={close} />}
      {editing && "version" in editing && <VersionDialog version={editing.version} name={nameOf(data, editing.version)} groups={groups} onClose={close} />}
      {editing && "group" in editing && <GroupDialog group={editing.group} charger={charger} onClose={close} />}
    </div>
  );
}

const nameOf = (data: Packages, v: PackageVersion) => data.packages.find((p) => p.key === v.packageKey)?.name ?? "";
const order = (data: Packages, v: PackageVersion) => data.packages.findIndex((p) => p.key === v.packageKey);

/** The buttons and error every dialog here ends with. */
function Footer({ save, onClose }: { save: { formError?: string; errors: FieldErrors; busy: boolean }; onClose: () => void }) {
  return (
    <div className="space-y-5">
      <FormError>{save.formError}</FormError>
      <div className="flex justify-end gap-2">
        <Button variant="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" busy={save.busy}>
          Save changes
        </Button>
      </div>
    </div>
  );
}

function NameDialog({ info, onClose }: { info: PackageInfo; onClose: () => void }) {
  const save = useAction((body: Partial<PackageInfo>) => api.patch(`/packages/${info.key}`, body), { success: "Package saved", onDone: onClose });
  return (
    <Dialog title={`Edit ${info.name}`} onClose={onClose}>
      <form
        className="space-y-5"
        onSubmit={(e) => {
          e.preventDefault();
          const f = new FormData(e.currentTarget);
          save.run({ name: String(f.get("name")), bestFor: String(f.get("bestFor")), isActive: f.has("isActive") });
        }}
      >
        <Input label="Name" name="name" defaultValue={info.name} required maxLength={80} errors={save.errors} />
        <Textarea label="Best for" name="bestFor" rows={2} defaultValue={info.bestFor} maxLength={160} optional errors={save.errors} hint="Public text, so prices are not allowed here." />
        <Check name="isActive" defaultChecked={info.isActive} label="Active" hint="Switched off: hidden on the website, and staff can't choose it for any charger type." />
        <Footer save={save} onClose={onClose} />
      </form>
    </Dialog>
  );
}

const USE = [
  { value: "none", label: "Not in this package" },
  { value: "included", label: "Included" },
  { value: "addon-on", label: "Add-on, on by default" },
  { value: "addon-off", label: "Add-on, off by default" },
];

function VersionDialog({ version: v, name, groups, onClose }: { version: PackageVersion; name: string; groups: PriceGroup[]; onClose: () => void }) {
  const [ownTerms, setOwnTerms] = useState(v.terms !== null);
  const save = useAction((body: Record<string, unknown>) => api.patch(`/packages/versions/${v.id}`, body), { success: "Package saved", onDone: onClose });
  const usage = (id: string) => {
    const link = v.groups.find((l) => l.groupId === id);
    return !link ? "none" : !link.isAddon ? "included" : link.onByDefault ? "addon-on" : "addon-off";
  };
  return (
    <Dialog title={`${name}, ${chargerLabel(v.chargerKw)}`} onClose={onClose} wide>
      <form
        className="space-y-6"
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          const f = new FormData(e.currentTarget);
          const days = String(f.get("validDays")).trim();
          save.run({
            isActive: f.has("isActive"),
            jobDescription: f.get("jobDescription"),
            discountType: f.get("discountType"),
            discountValue: String(f.get("discountValue")).trim() || "0",
            validDays: days ? Number(days) : null,
            terms: ownTerms ? f.get("terms") : null,
            groups: groups
              .map((g) => ({ groupId: g.id, use: f.get(`group.${g.id}`) }))
              .filter((g) => g.use !== "none")
              .map(({ groupId, use }) => ({ groupId, isAddon: use !== "included", onByDefault: use !== "addon-off" })),
          });
        }}
      >
        <Check name="isActive" defaultChecked={v.isActive} label="Active" hint="Staff can choose it for quotations and invoices. It needs a price and items in every group first." />
        <Textarea label="Job description" name="jobDescription" rows={2} maxLength={2000} defaultValue={v.jobDescription} errors={save.errors} />
        <fieldset>
          <legend className="text-sm font-medium text-ink/75">Price groups</legend>
          <ul className="mt-2 divide-y divide-ink/8">
            {groups.map((g) => (
              <li key={g.id} className="grid items-center gap-2 py-2.5 sm:grid-cols-[minmax(0,1fr)_7rem_15rem]">
                <span className="font-medium">{g.title}</span>
                <span className="tabular-nums text-muted sm:text-right">{money(g.price)}</span>
                <Select hideLabel label={`Use of ${g.title}`} name={`group.${g.id}`} defaultValue={usage(g.id)} options={USE} />
              </li>
            ))}
          </ul>
        </fieldset>
        <div className="grid gap-5 sm:grid-cols-3">
          <Select
            label="Discount"
            name="discountType"
            defaultValue={v.discountType}
            options={[
              { value: "amount", label: "Fixed amount (Rs.)" },
              { value: "percent", label: "Percentage (%)" },
            ]}
          />
          <Input label="Discount value" name="discountValue" inputMode="decimal" defaultValue={v.discountValue} errors={save.errors} />
          <Input label="Valid for (days)" name="validDays" type="number" min={1} max={365} defaultValue={v.validDays ?? ""} optional errors={save.errors} hint="Empty: use Settings." />
        </div>
        <Check label="Use different terms for this package" checked={ownTerms} onChange={(e) => setOwnTerms(e.target.checked)} hint="Otherwise it uses the default terms in Settings." />
        {ownTerms && <Textarea label="Terms" name="terms" rows={8} maxLength={4000} defaultValue={v.terms ?? ""} errors={save.errors} hint="One term per line." />}
        <Footer save={save} onClose={onClose} />
      </form>
    </Dialog>
  );
}

function GroupDialog({ group, charger, onClose }: { group: PriceGroup | null; charger: number; onClose: () => void }) {
  const [sections, setSections] = useState(group?.sections ?? [{ title: "", items: [{ description: "", brand: "", quantity: "", unit: "" }] }]);
  const save = useAction((body: Record<string, unknown>) => (group ? api.patch(`/packages/groups/${group.id}`, body) : api.post("/packages/groups", { ...body, chargerKw: charger })), {
    success: group ? "Price group saved" : "Price group added. Edit a package to use it.",
    onDone: onClose,
  });
  return (
    <Dialog title={group ? `${group.title}, ${chargerLabel(charger)}` : `New price group for ${chargerLabel(charger)}`} onClose={onClose} wide>
      <form
        className="space-y-6"
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          const f = new FormData(e.currentTarget);
          save.run({ title: f.get("title"), price: f.get("price"), sections });
        }}
      >
        <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_11rem]">
          <Input label="Title" name="title" maxLength={120} defaultValue={group?.title} errors={save.errors} />
          <Input label="Price (Rs.)" name="price" inputMode="decimal" defaultValue={group?.price} errors={save.errors} hint="One price for all its items." />
        </div>
        {JSON.stringify(sections).includes("__") && <p className="rounded-xl bg-amber-100 px-3.5 py-2.5 text-sm font-medium text-amber-900">Replace each ____ with the size your electrician confirmed. Until then, quotations with these items can only be drafts.</p>}
        <SectionsEditor sections={sections} onChange={setSections} errors={save.errors} prefix="sections" />
        <Footer save={save} onClose={onClose} />
      </form>
    </Dialog>
  );
}
