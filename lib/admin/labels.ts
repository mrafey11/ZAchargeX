import { sentence } from "./format";
import type { LeadSource, LeadStatus } from "./types";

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

export const options = (values: readonly string[]) => values.map((value) => ({ value, label: sentence(value) }));
