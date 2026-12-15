import { appendFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { validateBooking, type BookingInput, type BookingResponse } from "@/lib/booking";

/*
 * POST /api/booking
 *
 * Validates a booking and delivers it:
 *  1. If BOOKING_WEBHOOK_URL is set, the booking is POSTed there as JSON
 *     (Zapier / Make / n8n / Google Apps Script / Slack incoming webhook / your CRM).
 *  2. Otherwise, outside production, it is appended to .data/bookings.jsonl so you can test locally.
 *  3. In production with no webhook configured it returns 503, and the form
 *     falls back to WhatsApp so no booking is silently lost.
 */

const json = (body: BookingResponse, status: number) => Response.json(body, { status });

// Best-effort rate limit: 5 bookings per IP per 10 minutes (per server instance).
const WINDOW_MS = 10 * 60 * 1000;
const LIMIT = 5;
const hits = new Map<string, number[]>();

function rateLimited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();
  return recent.length > LIMIT;
}

async function deliver(booking: BookingInput & { id: string; createdAt: string }) {
  const webhook = process.env.BOOKING_WEBHOOK_URL;
  if (webhook) {
    const res = await fetch(webhook, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "booking", source: "website", ...booking }),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) throw new Error(`Webhook responded ${res.status}`);
    return;
  }

  if (process.env.NODE_ENV !== "production") {
    const dir = path.join(process.cwd(), ".data");
    await mkdir(dir, { recursive: true });
    await appendFile(path.join(dir, "bookings.jsonl"), JSON.stringify(booking) + "\n", "utf8");
    return;
  }

  throw new NotConfiguredError();
}

class NotConfiguredError extends Error {}

export async function POST(request: Request) {
  if (!request.headers.get("content-type")?.includes("application/json")) {
    return json({ ok: false, message: "Send the booking as JSON." }, 415);
  }

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (rateLimited(ip)) {
    return json({ ok: false, message: "Too many requests. Please try again in a few minutes." }, 429);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return json({ ok: false, message: "Invalid request body." }, 400);
  }

  // Honeypot: real users never fill the hidden "company" field.
  if (typeof body === "object" && body && "company" in body && (body as { company?: unknown }).company) {
    return json({ ok: true, id: "ZX-OK" }, 201);
  }

  const result = validateBooking(body);
  if (!result.ok) {
    return json({ ok: false, message: "Please check the highlighted fields.", errors: result.errors }, 400);
  }

  const id = `ZX-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;
  try {
    await deliver({ ...result.data, id, createdAt: new Date().toISOString() });
  } catch (err) {
    if (err instanceof NotConfiguredError) {
      console.error("[booking] BOOKING_WEBHOOK_URL is not set; booking could not be stored.");
      return json({ ok: false, message: "Online booking is temporarily unavailable." }, 503);
    }
    console.error("[booking] delivery failed:", err);
    return json({ ok: false, message: "We couldn't save your booking. Please try again or use WhatsApp." }, 502);
  }

  return json({ ok: true, id }, 201);
}
