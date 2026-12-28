"use client";

import { useCars, usePackages } from "@/lib/admin/hooks";
import { chargerLabel, NOT_SPECIFIED, packageLabel } from "@/lib/admin/labels";
import type { Installation } from "@/lib/admin/types";
import { NOT_SURE, OTHER_VEHICLE } from "@/lib/booking";
import { FilterSelect } from "./data-list";

/** Car, charger type and package filters for the lead and booking lists. */
export function InstallationFilters() {
  const cars = useCars();
  const { data } = usePackages();
  return (
    <>
      <FilterSelect name="vehicle" label="Any car" options={[...(cars.data ?? []).flatMap((g) => g.vehicles), OTHER_VEHICLE].map((value) => ({ value, label: value }))} />
      <FilterSelect name="chargerKw" label="Any charger type" options={(data?.chargers ?? []).map((kw) => ({ value: String(kw), label: chargerLabel(kw) }))} />
      <FilterSelect name="packageKey" label="Any package" options={[...(data?.packages ?? []).map((p) => ({ value: p.key as string, label: p.name })), { value: NOT_SURE.key, label: packageLabel(NOT_SURE.key) }]} />
    </>
  );
}

export function InstallationCell({ of: { chargerKw, packageKey } }: { of: Installation }) {
  const { data } = usePackages();
  if (!chargerKw && !packageKey) return <span className="text-muted">{NOT_SPECIFIED}</span>;
  return (
    <>
      <span className="block">{packageLabel(packageKey, data?.packages)}</span>
      <span className="block text-sm text-muted">{chargerKw ? chargerLabel(chargerKw) : "Charger not specified"}</span>
    </>
  );
}
