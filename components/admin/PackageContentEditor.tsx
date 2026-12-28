"use client";

import { Plus, Trash2, X } from "lucide-react";
import type { FieldErrors } from "@/lib/admin/api";
import type { ContentItem, DocumentGroup, PackageContent, Section } from "@/lib/admin/types";
import { Check, Input, Select, Textarea } from "./form";
import { Button, Card } from "./ui";

const replaceAt = <T,>(list: T[], index: number, change: Partial<T>) => list.map((x, i) => (i === index ? { ...x, ...change } : x));
const without = <T,>(list: T[], index: number) => list.filter((_, i) => i !== index);

const BLANK_ITEM: ContentItem = { description: "", brand: "", quantity: "", unit: "" };
const BLANK_SECTION: Section = { title: "", items: [BLANK_ITEM] };

const IconButton = ({ label, onClick, icon: Icon }: { label: string; onClick: () => void; icon: typeof X }) => (
  <button type="button" onClick={onClick} aria-label={label} title={label} className="flex h-11 w-9 shrink-0 items-center justify-center rounded-lg text-muted hover:bg-red-50 hover:text-red-700">
    <Icon className="h-4 w-4" />
  </button>
);

/** The items under one price. Used on documents and on the Packages page. `prefix` is where the API reports errors. */
export function SectionsEditor({ sections, onChange, errors, prefix }: { sections: Section[]; onChange: (sections: Section[]) => void; errors: FieldErrors; prefix: string }) {
  return (
    <div className="space-y-5">
      {sections.map((s, si) => {
        const at = `${prefix}.${si}`;
        const setItems = (items: ContentItem[]) => onChange(replaceAt(sections, si, { items }));
        return (
          <div key={si}>
            <div className="flex items-start gap-1">
              <Input hideLabel label={`Section ${si + 1} title`} name={`${at}.title`} placeholder="Section title" value={s.title} maxLength={120} onChange={(e) => onChange(replaceAt(sections, si, { title: e.target.value }))} errors={errors} className="flex-1 sm:max-w-sm" />
              <IconButton label={`Remove section ${s.title || si + 1}`} icon={Trash2} onClick={() => onChange(without(sections, si))} />
            </div>
            <ul className="mt-2.5 space-y-2.5 border-l-2 border-pale pl-3">
              {s.items.map((item, i) => {
                const field = (key: keyof ContentItem) => ({
                  hideLabel: true,
                  name: `${at}.items.${i}.${key}`,
                  value: item[key],
                  errors,
                  onChange: (e: React.ChangeEvent<HTMLInputElement>) => setItems(replaceAt(s.items, i, { [key]: e.target.value })),
                });
                return (
                  <li key={i} className="flex items-start gap-1 border-b border-ink/8 pb-2.5 last:border-0 sm:border-0 sm:pb-0">
                    <div className="grid min-w-0 flex-1 grid-cols-2 gap-2 sm:grid-cols-[minmax(0,2.2fr)_minmax(0,1.4fr)_4rem_4rem]">
                      <Input label="Item" placeholder="Item" maxLength={300} {...field("description")} className="col-span-2 sm:col-span-1" />
                      <Input label="Brand options" placeholder="Brand options" maxLength={120} {...field("brand")} className="col-span-2 sm:col-span-1" />
                      <Input label="Quantity" placeholder="Qty" inputMode="decimal" {...field("quantity")} />
                      <Input label="Unit" placeholder="Unit" maxLength={20} {...field("unit")} />
                    </div>
                    <IconButton label={`Remove ${item.description || "item"}`} icon={X} onClick={() => setItems(without(s.items, i))} />
                  </li>
                );
              })}
            </ul>
            {errors[`${at}.items`] && <p className="mt-1.5 text-sm text-red-600">{errors[`${at}.items`]}</p>}
            <button type="button" onClick={() => setItems([...s.items, BLANK_ITEM])} className="mt-2.5 inline-flex min-h-9 items-center gap-1.5 text-sm font-semibold text-leaf hover:underline">
              <Plus className="h-4 w-4" /> Add item
            </button>
          </div>
        );
      })}
      <Button small variant="outline" icon={Plus} onClick={() => onChange([...sections, BLANK_SECTION])}>
        Add section
      </Button>
    </div>
  );
}

/** Everything a package filled in. Staff can change all of it without changing the package itself. */
export default function PackageContentEditor({ content, onChange, errors }: { content: PackageContent; onChange: (change: Partial<PackageContent>) => void; errors: FieldErrors }) {
  const { groups } = content;
  const setGroup = (i: number, change: Partial<DocumentGroup>) => onChange({ groups: replaceAt(groups, i, change) });
  return (
    <Card title="Items and prices">
      <Textarea label="Job description" name="jobDescription" rows={2} maxLength={2000} value={content.jobDescription} onChange={(e) => onChange({ jobDescription: e.target.value })} errors={errors} />
      <ol className="mt-6 space-y-4">
        {groups.map((g, i) => {
          // A switched-off add-on opens again when something in it needs fixing.
          const open = g.selected || Object.keys(errors).some((k) => k.startsWith(`groups.${i}.`));
          return (
          <li key={i} className={`rounded-2xl border p-4 ${g.selected ? "border-ink/10" : "border-dashed border-ink/20 bg-ink/3"}`}>
            {g.isAddon && <Check label={`Optional add-on: ${g.title || "untitled"}`} checked={g.selected} onChange={(e) => setGroup(i, { selected: e.target.checked })} className={open ? "mb-4" : ""} />}
            {open && (
              <>
                <div className="flex items-start gap-2">
                  <div className="grid min-w-0 flex-1 gap-3 sm:grid-cols-[minmax(0,1fr)_11rem]">
                    <Input label="Price group" name={`groups.${i}.title`} value={g.title} maxLength={120} onChange={(e) => setGroup(i, { title: e.target.value })} errors={errors} />
                    <Input label="Price (Rs.)" name={`groups.${i}.price`} inputMode="decimal" value={g.price} onChange={(e) => setGroup(i, { price: e.target.value })} errors={errors} />
                  </div>
                  {groups.length > 1 && !g.isAddon && (
                    <div className="mt-6.5">
                      <IconButton label={`Remove ${g.title || "price group"}`} icon={Trash2} onClick={() => onChange({ groups: without(groups, i) })} />
                    </div>
                  )}
                </div>
                <div className="mt-4">
                  <SectionsEditor sections={g.sections} onChange={(sections) => setGroup(i, { sections })} errors={errors} prefix={`groups.${i}.sections`} />
                </div>
              </>
            )}
          </li>
          );
        })}
      </ol>
      {errors.groups && <p className="mt-2 text-sm text-red-600">{errors.groups}</p>}
      <Button
        variant="outline"
        icon={Plus}
        className="mt-4"
        disabled={groups.length >= 30}
        onClick={() => onChange({ groups: [...groups, { key: "other", title: "", price: "", sections: [BLANK_SECTION], isAddon: false, selected: true }] })}
      >
        Add price group
      </Button>
      <div className="mt-7 grid gap-3 border-t border-ink/8 pt-6 sm:grid-cols-3">
        <Select
          label="Discount"
          name="discountType"
          value={content.discountType}
          onChange={(e) => onChange({ discountType: e.target.value as PackageContent["discountType"] })}
          options={[
            { value: "amount", label: "Fixed amount (Rs.)" },
            { value: "percent", label: "Percentage (%)" },
          ]}
        />
        <Input label={content.discountType === "percent" ? "Discount %" : "Discount (Rs.)"} name="discountValue" inputMode="decimal" value={content.discountValue} onChange={(e) => onChange({ discountValue: e.target.value })} errors={errors} />
        <Input label="Tax %" name="taxPercent" inputMode="decimal" value={content.taxPercent} onChange={(e) => onChange({ taxPercent: e.target.value })} errors={errors} hint="Leave at 0 unless tax applies." />
      </div>
    </Card>
  );
}
