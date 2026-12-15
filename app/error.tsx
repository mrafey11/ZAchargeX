"use client"; // Error boundaries must be Client Components

import { useEffect } from "react";
import { RotateCcw, Zap } from "lucide-react";
import { whatsappLink } from "@/lib/site";

export default function Error({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="flex min-h-[100svh] flex-col items-center justify-center bg-mint px-5 text-center">
      <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-lime text-ink">
        <Zap className="h-8 w-8" />
      </span>
      <h1 className="display mt-8 text-4xl md:text-5xl">Something tripped the breaker.</h1>
      <p className="mt-4 max-w-md text-lg text-muted">Please try again. If it keeps happening, message us on WhatsApp and we&apos;ll help you book.</p>
      <div className="mt-10 flex flex-wrap justify-center gap-3">
        <button onClick={() => retry()} className="inline-flex items-center gap-2 rounded-full bg-ink px-6 py-3.5 text-sm font-semibold text-white">
          <RotateCcw className="h-4 w-4" /> Try again
        </button>
        <a
          href={whatsappLink()}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center rounded-full border border-ink/15 bg-white px-6 py-3.5 text-sm font-semibold"
        >
          WhatsApp us
        </a>
      </div>
    </main>
  );
}
