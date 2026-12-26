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
