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
