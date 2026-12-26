import type { Metadata } from "next";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <main className="relative flex min-h-[100svh] flex-col items-center justify-center overflow-hidden bg-mint px-5 text-center">
      <div className="dot-grid pointer-events-none absolute inset-0 opacity-70" />
      <div className="pointer-events-none absolute -right-40 -top-40 h-[480px] w-[480px] rounded-full bg-lime/30 blur-[140px]" />
      <p className="display text-outline relative text-[38vw] leading-none md:text-[16rem]">404</p>
      <h1 className="display relative -mt-6 text-4xl md:text-5xl">This socket isn&apos;t wired up.</h1>
      <p className="relative mt-4 max-w-md text-lg text-muted">The page you&apos;re looking for doesn&apos;t exist or has moved.</p>
      <div className="relative mt-10">
        {/* A plain link: Next loads this file with every page, so it must stay light. */}
        <Link href="/" className="inline-flex items-center gap-2.5 rounded-full bg-lime px-6 py-3.5 text-sm font-semibold transition-colors hover:bg-ink hover:text-white">
          Back to home <ArrowLeft className="h-4 w-4" />
        </Link>
      </div>
    </main>
  );
}
