import { useCallback, useEffect, useRef } from "react";

/** Shared by the booking form and campaign enquiry forms. Both post to the NestJS API. */

export type SendResult<T> = { ok: true; data: T } | { ok: false; message: string; errors: Record<string, string> };

const FAILED = "We couldn't send your details just now. Please try again, or send them on WhatsApp.";

export async function sendPublicForm<T>(path: string, body: unknown): Promise<SendResult<T>> {
  try {
    const res = await fetch(`/backend/public${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(20_000),
    });
    const data = (await res.json().catch(() => null)) as (T & { message?: string; errors?: Record<string, string> }) | null;
    if (res.ok && data) return { ok: true, data };
    // Only messages meant for the visitor (4xx) are shown as they are.
    return { ok: false, message: (res.status < 500 && data?.message) || FAILED, errors: data?.errors ?? {} };
  } catch {
    return { ok: false, message: navigator.onLine ? FAILED : "You appear to be offline. Please try again, or send your details on WhatsApp.", errors: {} };
  }
}

/** crypto.randomUUID only exists on https; this also works when testing from a phone on the local network. */
function uuid() {
  const b = crypto.getRandomValues(new Uint8Array(16));
  b[6] = (b[6] & 0x0f) | 0x40;
  b[8] = (b[8] & 0x3f) | 0x80;
  const hex = Array.from(b, (x) => x.toString(16).padStart(2, "0")).join("");
  return [hex.slice(0, 8), hex.slice(8, 12), hex.slice(12, 16), hex.slice(16, 20), hex.slice(20)].join("-");
}

/**
 * One id per filled-in form: pressing the button twice, or retrying after a lost connection,
 * saves only once. Also measures how long the form was open, which the API uses to spot bots.
 */
export function useSubmission() {
  const state = useRef({ id: "", openedAt: 0 });
  const renew = useCallback(() => {
    state.current = { id: uuid(), openedAt: performance.now() };
  }, []);
  useEffect(renew, [renew]);
  const read = useCallback(() => ({ submissionId: state.current.id, elapsedMs: Math.round(performance.now() - state.current.openedAt) }), []);
  return { read, renew };
}

export const isMobile = (phone: string) => /^(\+92|0092|92|0)?3\d{9}$/.test(phone.replace(/[\s().-]/g, ""));
export const isEmail = (email: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
