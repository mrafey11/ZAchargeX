"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { CircleUser, LogOut, Menu, ShieldAlert, X } from "lucide-react";
import logo from "@/public/logo.jpeg";
import { api } from "@/lib/admin/api";
import { sentence } from "@/lib/admin/format";
import { useMe } from "@/lib/admin/hooks";
import { isCurrent, NAV } from "@/lib/admin/nav";
import type { User } from "@/lib/admin/types";
import { EmptyState, ErrorState, PageSkeleton, Skeleton } from "./ui";

async function signOut() {
  await api.post("/auth/logout", {}, { auth: false }).catch(() => {});
  // A full page load also clears everything held in memory.
  // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- a full load clears all in-memory data
  window.location.assign("/admin/login");
}

function Menubar({ user, onNavigate }: { user: User | undefined; onNavigate?: () => void }) {
  const pathname = usePathname();
  return (
    <div className="flex h-full flex-col">
      <nav aria-label="CRM" className="flex-1 space-y-6 overflow-y-auto px-3 py-2">
        {user
          ? NAV.map((group) => {
              const items = group.items.filter((i) => i.roles.includes(user.role));
              if (!items.length) return null;
              return (
                <div key={group.title}>
                  <p className="px-3 pb-1.5 text-xs font-semibold text-muted">{group.title}</p>
                  <ul className="space-y-0.5">
                    {items.map(({ href, label, icon: Icon }) => {
                      const current = isCurrent(href, pathname);
                      return (
                        <li key={href}>
                          <Link
                            href={href}
                            onClick={onNavigate}
                            aria-current={current ? "page" : undefined}
                            className={`flex min-h-10 items-center gap-3 rounded-xl px-3 text-[15px] font-medium transition-colors ${
                              current ? "bg-lime text-ink" : "text-ink/75 hover:bg-mint hover:text-ink"
                            }`}
                          >
                            <Icon className="h-[18px] w-[18px]" strokeWidth={1.9} />
                            {label}
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              );
            })
          : Array.from({ length: 6 }, (_, i) => <Skeleton key={i} className="mx-3 h-8" />)}
      </nav>
      <div className="border-t border-ink/10 p-3">
        {user && (
          <Link href="/admin/account" onClick={onNavigate} className="flex items-center gap-3 rounded-xl px-3 py-2 hover:bg-mint">
            <CircleUser className="h-8 w-8 shrink-0 text-leaf" strokeWidth={1.5} />
            <span className="min-w-0">
              <span className="block truncate text-sm font-semibold">{user.fullName}</span>
              <span className="block text-xs text-muted">{sentence(user.role)}</span>
            </span>
          </Link>
        )}
        <button type="button" onClick={() => void signOut()} className="mt-1 flex min-h-10 w-full items-center gap-3 rounded-xl px-3 text-[15px] font-medium text-ink/75 hover:bg-mint hover:text-ink">
          <LogOut className="h-[18px] w-[18px]" strokeWidth={1.9} /> Sign out
        </button>
      </div>
    </div>
  );
}

const Logo = () => (
  <Link href="/admin" aria-label="CRM dashboard" className="inline-block">
    <Image src={logo} alt="ZA ChargeX" sizes="140px" className="h-8 w-auto" />
  </Link>
);

/** Sidebar on desktop, top bar with a slide-in menu on phones. */
export default function Shell({ children }: { children: React.ReactNode }) {
  const me = useMe();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <div className="min-h-dvh bg-mint text-ink lg:pl-64">
      <a href="#main" className="sr-only z-[90] rounded-full bg-ink px-5 py-3 text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
        Skip to content
      </a>
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-ink/8 bg-white lg:flex">
        <div className="px-6 pb-4 pt-6">
          <Logo />
        </div>
        <div className="min-h-0 flex-1">
          <Suspense>
            <Menubar user={me.data} />
          </Suspense>
        </div>
      </aside>

      <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-ink/8 bg-white px-4 lg:hidden">
        <Logo />
        <button type="button" onClick={() => setOpen(true)} aria-label="Open menu" aria-expanded={open} className="flex h-11 w-11 items-center justify-center rounded-full bg-ink text-white">
          <Menu className="h-5 w-5" />
        </button>
      </header>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button type="button" aria-label="Close menu" tabIndex={-1} onClick={() => setOpen(false)} className="absolute inset-0 bg-ink/45" />
          <div role="dialog" aria-modal="true" aria-label="Menu" className="absolute inset-y-0 right-0 flex w-[min(20rem,86vw)] flex-col bg-white">
            <div className="flex h-16 shrink-0 items-center justify-between px-6">
              <span className="font-semibold">Menu</span>
              <button type="button" autoFocus onClick={() => setOpen(false)} aria-label="Close menu" className="-mr-3 flex h-11 w-11 items-center justify-center rounded-full hover:bg-mint">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="min-h-0 flex-1">
              <Menubar user={me.data} onNavigate={() => setOpen(false)} />
            </div>
          </div>
        </div>
      )}

      <main id="main" className="mx-auto max-w-7xl px-4 py-7 sm:px-6 lg:px-10 lg:py-10">
        <Suspense fallback={<PageSkeleton />}>
          {/* The page asks for its own data while we still look up who is signed in. The API decides what they may see. */}
          {me.error && !me.data ? <ErrorState error={me.error} onRetry={() => void me.refetch()} /> : <AccessCheck user={me.data}>{children}</AccessCheck>}
        </Suspense>
      </main>
    </div>
  );
}

/** A clear message when someone opens a link their role can't use. */
function AccessCheck({ user, children }: { user: User | undefined; children: React.ReactNode }) {
  const pathname = usePathname();
  const item = NAV.flatMap((g) => g.items).find((i) => i.href !== "/admin" && isCurrent(i.href, pathname));
  if (user && item && !item.roles.includes(user.role)) {
    return <EmptyState icon={ShieldAlert} title={`${item.label} isn't available for your role`} text="Ask an admin if you think you should have access." />;
  }
  return children;
}
