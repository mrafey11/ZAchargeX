"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { useMe } from "@/lib/admin/hooks";
import { NAV } from "@/lib/admin/nav";
import { PageHeader } from "../ui";

export default function DashboardPage() {
  const { data: user } = useMe();
  if (!user) return null;
  const items = NAV.flatMap((g) => g.items).filter((i) => i.href !== "/admin" && i.roles.includes(user.role));
  return (
    <>
      <PageHeader title={`Hello, ${user.fullName.split(" ")[0]}`} text="Choose where to start." />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {items.map(({ href, label, icon: Icon }) => (
          <Link key={href} href={href} className="group flex items-center gap-4 rounded-3xl bg-white p-6 ring-1 ring-ink/5 transition-colors hover:bg-pale">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-lime">
              <Icon className="h-5 w-5" />
            </span>
            <span className="flex-1 text-lg font-semibold">{label}</span>
            <ArrowUpRight className="h-5 w-5 text-muted transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </Link>
        ))}
      </div>
    </>
  );
}
