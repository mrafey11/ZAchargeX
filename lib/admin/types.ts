export type Role = "admin" | "sales" | "accounts";

export type Page<T> = { data: T[]; page: number; pageSize: number; total: number };

export type User = { id: string; email: string; fullName: string; role: Role };

export type Staff = User & { isActive: boolean; createdAt: string };

export type Settings = {
  name: string;
  address: string;
  phone: string;
  email: string;
  website: string;
  taxNumber: string;
  bankDetails: string;
  quotationTerms: string;
  invoiceTerms: string;
  quotationValidDays: number;
  invoiceDueDays: number;
  defaultTaxPercent: string;
};

export type LeadStatus = "new" | "contacted" | "quoted" | "won" | "lost";
export type LeadSource = "website" | "campaign" | "whatsapp" | "phone" | "referral" | "walk_in" | "other";

export type LeadFields = {
  id: string;
  customerId: string | null;
  name: string;
  phone: string | null;
  email: string | null;
  address: string;
  city: string;
  chargerInterest: string;
  message: string;
  source: LeadSource;
  campaignId: string | null;
  campaignTitle: string | null;
  status: LeadStatus;
  assignedTo: string | null;
  assignedName: string | null;
  createdAt: string;
  updatedAt: string;
};

export type Lead = LeadFields & { nextFollowUp: string | null; enquiryCount: number };

export type LinkedDocument = { id: string; number: string; status: string; total: string; balance?: string; createdAt?: string; issueDate?: string };

export type LeadDetail = LeadFields & {
  booking: { reference: string; vehicle: string; deliveryDate: string; area: string } | null;
  knownCustomer: { id: string; name: string } | null;
  otherEnquiries: { id: string; name: string; status: LeadStatus; source: LeadSource; message: string; createdAt: string }[];
  activities: { id: string; kind: string; body: string; by: string | null; at: string }[];
  followUps: { id: string; dueOn: string; note: string; completedAt: string | null }[];
  quotations: LinkedDocument[];
  emails: { id: string; kind: string; to: string; status: string; error: string | null; createdAt: string; sentAt: string | null }[];
};

export type Booking = {
  id: string;
  leadId: string;
  reference: string;
  name: string;
  phone: string | null;
  email: string | null;
  vehicle: string;
  deliveryDate: string;
  area: string;
  leadStatus: LeadStatus;
  createdAt: string;
};

export type Customer = {
  id: string;
  name: string;
  phone: string | null;
  email: string | null;
  address: string;
  city: string;
  taxNumber: string;
  notes: string;
  createdAt: string;
};

export type CustomerDetail = Customer & {
  leads: { id: string; status: LeadStatus; source: LeadSource; message: string; createdAt: string }[];
  quotations: LinkedDocument[];
  invoices: LinkedDocument[];
};

export type EmailLog = {
  id: string;
  kind: string;
  to: string;
  subject: string;
  status: "pending" | "sending" | "sent" | "failed";
  attempts: number;
  error: string | null;
  leadId: string | null;
  quotationId: string | null;
  invoiceId: string | null;
  createdAt: string;
  sentAt: string | null;
};
