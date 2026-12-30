import { NOT_SURE } from "@/lib/booking";
import { sentence } from "./format";
import type { DocumentKind, LeadSource, LeadStatus, PackageInfo, Placement } from "./types";

export const LEAD_STATUSES: LeadStatus[] = ["new", "contacted", "quoted", "won", "lost"];

const SOURCES: Record<LeadSource, string> = {
  website: "Website",
  campaign: "Campaign",
  whatsapp: "WhatsApp",
  phone: "Phone call",
  referral: "Referral",
  walk_in: "Walk-in",
  other: "Other",
};
export const sourceLabel = (source: LeadSource) => SOURCES[source];
export const SOURCE_OPTIONS = Object.entries(SOURCES).map(([value, label]) => ({ value, label }));

export const NOT_SPECIFIED = "Not specified";
export const chargerLabel = (kw: number | null) => (kw ? `${kw} kW` : NOT_SPECIFIED);
export const packageLabel = (key: string | null, packages: PackageInfo[] = []) =>
  key === null ? NOT_SPECIFIED : key === NOT_SURE.key ? "Not sure, wants advice" : (packages.find((p) => p.key === key)?.name ?? "…");

/** What a quotation or invoice is for. */
export const documentLabel = (d: { kind: DocumentKind; packageName: string }) => (d.kind === "site_visit" ? "Site Visit" : d.packageName || "Custom");
export const packageFilter = (packages: PackageInfo[] = []) => [...packages.map((p) => ({ value: p.key as string, label: p.name })), { value: "site_visit", label: "Site Visit" }, { value: "custom", label: "Custom" }];

export const QUOTATION_STATUSES = [...["draft", "sent", "accepted", "rejected", "expired"].map((value) => ({ value, label: sentence(value) })), { value: "superseded", label: "Replaced" }];

export const EARTHING_CHECKS = { checked: "Existing earthing checked", site_visit: "To be checked at site visit" } as const;

const CHANNELS = { email: "Email", whatsapp: "WhatsApp", other: "Handed over another way" } as const;
export const channelLabel = (channel: keyof typeof CHANNELS) => CHANNELS[channel];

export const options = (values: readonly string[]) => values.map((value) => ({ value, label: sentence(value) }));

const PLACEMENTS: Record<Placement, string> = {
  top_banner: "Top banner",
  homepage_section: "Homepage section",
  popup: "Popup",
};
export const placementLabel = (placement: Placement) => PLACEMENTS[placement];
export const PLACEMENT_OPTIONS = Object.entries(PLACEMENTS).map(([value, label]) => ({ value, label }));

const METHODS: Record<string, string> = {
  cash: "Cash",
  bank_transfer: "Bank transfer",
  card: "Card",
  cheque: "Cheque",
  easypaisa: "Easypaisa",
  jazzcash: "JazzCash",
  other: "Other",
};
export const methodLabel = (method: string) => METHODS[method] ?? sentence(method);
export const METHOD_OPTIONS = Object.entries(METHODS).map(([value, label]) => ({ value, label }));
