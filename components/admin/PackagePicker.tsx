"use client";

import { useId, useState } from "react";
import { Check } from "lucide-react";
import type { FieldErrors } from "@/lib/admin/api";
import { usePackages } from "@/lib/admin/hooks";
import { chargerLabel, NOT_SPECIFIED, packageLabel } from "@/lib/admin/labels";
import type { Installation } from "@/lib/admin/types";
import { NOT_SURE } from "@/lib/booking";
import { Loaded, Skeleton } from "./ui";

export type Choice = { chargerKw: number | null; packageKey: string | null };

const option = "relative flex cursor-pointer rounded-2xl border transition has-focus-visible:ring-4 has-focus-visible:ring-lime/30 has-disabled:cursor-not-allowed";
const look = (on: boolean) => (on ? "border-leaf bg-pale" : "border-ink/15 bg-white hover:border-ink/40 has-disabled:bg-ink/3 has-disabled:hover:border-ink/15");

/**
 * "Select package": the one control for choosing a charger type and a package.
 * On quotations and invoices (`forDocument`) only finished packages can be chosen, and there is a "Custom" option.
 * On leads and bookings it only records what the customer wants, so everything can be chosen.
 */
export default function PackagePicker({
  value,
  onChange,
  asked,
  forDocument = false,
  required = false,
  errors = {},
}: {
  value: Choice;
  onChange: (choice: Choice) => void;
  /** What the customer asked for: decides which charger type is shown first. */
  asked?: Installation | null;
  forDocument?: boolean;
  required?: boolean;
  errors?: FieldErrors;
}) {
  const result = usePackages();
  const id = useId();
  // Looking at another charger type doesn't change a document until a package is chosen for it.
  const [viewed, setViewed] = useState<number | null>(null);
  const charger = viewed ?? value.chargerKw ?? asked?.chargerKw ?? null;
  const optional = !forDocument && !required;

  if (!result.data) return result.error ? <Loaded result={result}>{() => null}</Loaded> : <Skeleton className="h-44" />;
  const { chargers, packages, versions } = result.data;

  const chooseCharger = (kw: number | null) => {
    if (!forDocument) return onChange({ ...value, chargerKw: kw });
    const version = versions.find((v) => v.packageKey === value.packageKey && v.chargerKw === kw);
    setViewed(kw);
    if (version && !version.unavailable) {
      setViewed(null);
      onChange({ chargerKw: kw, packageKey: value.packageKey });
    }
  };
  const choosePackage = (key: string | null) => {
    setViewed(null);
    onChange({ chargerKw: forDocument && key === "custom" ? null : charger, packageKey: key });
  };

  const cards: { key: string | null; name: string; text: string; reason?: string | null }[] = packages.map((p) => ({
    key: p.key,
    name: p.name,
    text: forDocument && versions.find((v) => v.packageKey === p.key && v.chargerKw === charger)?.blanks.length ? "Draft only for now: some sizes are not confirmed yet." : p.bestFor,
    reason: !forDocument ? null : !charger ? "Select the charger type first." : versions.find((v) => v.packageKey === p.key && v.chargerKw === charger)?.unavailable,
  }));
  if (forDocument) cards.push({ key: "custom", name: "Custom (blank)", text: "Type your own items and prices." });
  else {
    cards.push({ key: NOT_SURE.key, name: "Not sure", text: "The customer wants advice." });
    if (optional) cards.push({ key: null, name: NOT_SPECIFIED, text: "Not asked yet." });
  }
  const inUse = (key: string | null) => value.packageKey === key && (key === "custom" || !forDocument || value.chargerKw === charger);
  const elsewhere = forDocument && value.chargerKw && value.chargerKw !== charger;

  return (
    <div className="space-y-5">
      <fieldset data-field="chargerKw">
        <legend className="mb-1.5 text-sm font-medium text-ink/75">Charger type</legend>
        <div className="flex flex-wrap gap-2">
          {[...chargers, ...(optional ? [null] : [])].map((kw) => (
            <label key={kw ?? "none"} className={`${option} items-center px-4 py-2.5 font-semibold ${look(charger === kw)}`}>
              <input type="radio" name={`${id}-charger`} className="sr-only" checked={charger === kw} onChange={() => chooseCharger(kw)} />
              {chargerLabel(kw)}
            </label>
          ))}
        </div>
        {errors.chargerKw && <p className="mt-1.5 text-sm text-red-600">{errors.chargerKw}</p>}
      </fieldset>
      <fieldset data-field="packageKey">
        <legend className="mb-1.5 text-sm font-medium text-ink/75">Select package</legend>
        <div className="grid gap-2.5 sm:grid-cols-2">
          {cards.map((c) => (
            <label key={c.key ?? "none"} className={`${option} items-start gap-3 p-4 ${look(inUse(c.key))}`}>
              <input type="radio" name={`${id}-package`} className="sr-only" checked={inUse(c.key)} disabled={!!c.reason} onChange={() => choosePackage(c.key)} />
              <span className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${inUse(c.key) ? "border-leaf bg-leaf text-white" : "border-ink/25"}`}>
                {inUse(c.key) && <Check className="h-3.5 w-3.5" />}
              </span>
              <span className={`min-w-0 ${c.reason ? "text-ink/60" : ""}`}>
                <span className="block font-semibold">{c.name}</span>
                <span className="block text-sm text-muted">{c.reason ? `${c.reason}${charger ? " You can use Custom instead." : ""}` : c.text}</span>
              </span>
            </label>
          ))}
        </div>
        {errors.packageKey && <p className="mt-1.5 text-sm text-red-600">{errors.packageKey}</p>}
        {elsewhere && value.packageKey && (
          <p className="mt-2 text-sm text-muted">
            Still in use here: {packageLabel(value.packageKey, packages)}, {chargerLabel(value.chargerKw)}. It stays until you choose another package.
          </p>
        )}
      </fieldset>
    </div>
  );
}
