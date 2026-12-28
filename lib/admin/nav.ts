import { Banknote, CalendarCheck, ChartColumn, Contact, FileText, History, Inbox, LayoutDashboard, Mail, Megaphone, Package, ReceiptText, Settings, UserCog, Wallet, type LucideIcon } from "lucide-react";
import type { Role } from "./types";

export type NavItem = { href: string; label: string; icon: LucideIcon; roles: Role[] };

const ALL: Role[] = ["admin", "sales", "accounts"];
const SALES: Role[] = ["admin", "sales"];
const MONEY: Role[] = ["admin", "accounts"];

/** The CRM menu. The API enforces the same rules; this only hides what a role can't use. */
export const NAV: { title: string; items: NavItem[] }[] = [
  { title: "Overview", items: [{ href: "/admin", label: "Dashboard", icon: LayoutDashboard, roles: ALL }] },
  {
    title: "Sales",
    items: [
      { href: "/admin/leads", label: "Leads", icon: Inbox, roles: SALES },
      { href: "/admin/bookings", label: "Bookings", icon: CalendarCheck, roles: SALES },
      { href: "/admin/customers", label: "Customers", icon: Contact, roles: ALL },
      { href: "/admin/campaigns", label: "Campaigns", icon: Megaphone, roles: SALES },
      { href: "/admin/quotations", label: "Quotations", icon: FileText, roles: ALL },
    ],
  },
  {
    title: "Money",
    items: [
      { href: "/admin/invoices", label: "Invoices", icon: ReceiptText, roles: MONEY },
      { href: "/admin/payments", label: "Payments", icon: Banknote, roles: MONEY },
      { href: "/admin/expenses", label: "Expenses", icon: Wallet, roles: MONEY },
      { href: "/admin/cash-flow", label: "Cash flow", icon: ChartColumn, roles: MONEY },
    ],
  },
  {
    title: "Records",
    items: [
      { href: "/admin/emails", label: "Email log", icon: Mail, roles: ALL },
      { href: "/admin/audit-log", label: "Audit log", icon: History, roles: ["admin"] },
    ],
  },
  {
    title: "Admin",
    items: [
      { href: "/admin/packages", label: "Packages", icon: Package, roles: ["admin"] },
      { href: "/admin/staff", label: "Staff", icon: UserCog, roles: ["admin"] },
      { href: "/admin/settings", label: "Settings", icon: Settings, roles: ["admin"] },
    ],
  },
];

export const isCurrent = (href: string, pathname: string) => (href === "/admin" ? pathname === href : pathname === href || pathname.startsWith(`${href}/`));
