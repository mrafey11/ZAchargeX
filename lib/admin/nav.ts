import { CalendarCheck, Contact, Inbox, LayoutDashboard, Mail, Settings, UserCog, type LucideIcon } from "lucide-react";
import type { Role } from "./types";

export type NavItem = { href: string; label: string; icon: LucideIcon; roles: Role[] };

const ALL: Role[] = ["admin", "sales", "accounts"];
const SALES: Role[] = ["admin", "sales"];

/** The CRM menu. The API enforces the same rules; this only hides what a role can't use. */
export const NAV: { title: string; items: NavItem[] }[] = [
  { title: "Overview", items: [{ href: "/admin", label: "Dashboard", icon: LayoutDashboard, roles: ALL }] },
  {
    title: "Sales",
    items: [
      { href: "/admin/leads", label: "Leads", icon: Inbox, roles: SALES },
      { href: "/admin/bookings", label: "Bookings", icon: CalendarCheck, roles: SALES },
      { href: "/admin/customers", label: "Customers", icon: Contact, roles: ALL },
    ],
  },
  {
    title: "Records",
    items: [{ href: "/admin/emails", label: "Email log", icon: Mail, roles: ALL }],
  },
  {
    title: "Admin",
    items: [
      { href: "/admin/staff", label: "Staff", icon: UserCog, roles: ["admin"] },
      { href: "/admin/settings", label: "Settings", icon: Settings, roles: ["admin"] },
    ],
  },
];

export const isCurrent = (href: string, pathname: string) => (href === "/admin" ? pathname === href : pathname === href || pathname.startsWith(`${href}/`));
