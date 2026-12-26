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

export type LineItem = { description: string; quantity: string; unitPrice: string; discountPercent: string; taxPercent: string };

export type Totals = { subtotal: string; discountTotal: string; taxTotal: string; total: string };

export type SentEmail = { id: string; to: string; status: string; error: string | null; createdAt: string; sentAt: string | null };

type DocumentBase = Totals & {
  id: string;
  number: string;
  clientName: string;
  clientPhone: string | null;
  clientEmail: string | null;
  clientAddress: string;
  issueDate: string;
  notes: string;
  terms: string;
  sentAt: string | null;
  createdAt: string;
};

type WithItems = { items: (LineItem & { id: string; lineTotal: string })[]; emails: SentEmail[] };

export type Quotation = DocumentBase & {
  leadId: string | null;
  customerId: string | null;
  validUntil: string;
  decidedAt: string | null;
  status: "draft" | "sent" | "accepted" | "rejected" | "expired";
  invoiceId: string | null;
  invoiceNumber: string | null;
};
export type QuotationDetail = Quotation & WithItems;

export type Invoice = DocumentBase & {
  quotationId: string | null;
  quotationNumber: string | null;
  customerId: string;
  dueDate: string;
  amountPaid: string;
  balance: string;
  cancelledAt: string | null;
  cancelReason: string | null;
  status: "draft" | "sent" | "partially_paid" | "paid" | "overdue" | "cancelled";
};

export type InvoicePayment = {
  id: string;
  amount: string;
  paidOn: string;
  method: string;
  reference: string;
  note: string;
  recordedBy: string | null;
  voidedAt: string | null;
  voidReason: string | null;
};
export type InvoiceDetail = Invoice & WithItems & { payments: InvoicePayment[] };

export type Payment = InvoicePayment & { invoiceId: string; invoiceNumber: string; clientName: string; createdAt: string };

export type Category = { id: string; name: string };

export type Expense = {
  id: string;
  categoryId: string;
  category: string;
  amount: string;
  spentOn: string;
  note: string;
  receiptName: string | null;
  recordedBy: string | null;
  voidedAt: string | null;
  voidReason: string | null;
};

export type CashPeriod = { period: string; moneyIn: string; moneyOut: string };

export type CashFlow = {
  from: string;
  to: string;
  moneyIn: string;
  moneyOut: string;
  net: string;
  outstanding: string;
  outstandingCount: number;
  overdue: string;
  overdueCount: number;
  step: "day" | "month";
  series: CashPeriod[];
  expensesByCategory: { name: string; amount: string }[];
  paymentsByMethod: { method: string; amount: string }[];
};

export type AuditEntry = {
  id: number;
  at: string;
  by: string | null;
  action: string;
  entityType: string;
  entityId: string;
  label: string;
  before: Record<string, unknown> | null;
  after: Record<string, unknown> | null;
};

export type Placement = "top_banner" | "homepage_section" | "popup";

export type Campaign = {
  id: string;
  title: string;
  body: string;
  buttonText: string;
  slug: string;
  url: string;
  placement: Placement;
  status: "draft" | "scheduled" | "active" | "paused" | "ended";
  imageUrl: string | null;
  startsAt: string;
  endsAt: string;
  createdAt: string;
  stats: { views: number; clicks: number; leads: number; conversions: number };
};

export type Dashboard = {
  quotations: { open: number; openTotal: string };
  /** Null for accounts staff. */
  sales: {
    newLeads: number;
    followUpsDue: number;
    latestLeads: { id: string; name: string; source: LeadSource; status: LeadStatus; createdAt: string; campaignTitle: string | null }[];
    activeCampaigns: { id: string; title: string; placement: Placement; endsAt: string; leads: number }[];
  } | null;
  /** Null for sales staff. */
  money: Pick<CashFlow, "moneyIn" | "moneyOut" | "net" | "outstanding" | "outstandingCount" | "overdue" | "overdueCount"> & { months: CashPeriod[] } | null;
};
