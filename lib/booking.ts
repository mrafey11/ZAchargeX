// Shared by the booking form (client) and /api/booking (server),
// so both sides apply exactly the same rules.

export const VEHICLES = ["Omoda E5", "Jaecoo J7 PHEV", "Other EV / PHEV"] as const;
export const AREAS = ["Islamabad", "Rawalpindi"] as const;

export type BookingInput = {
  name: string;
  phone: string;
  vehicle: string;
  date: string; // YYYY-MM-DD
  area: string;
};

export type BookingErrors = Partial<Record<keyof BookingInput, string>>;

export type BookingResponse =
  | { ok: true; id: string }
  | { ok: false; message: string; errors?: BookingErrors };

const PHONE_RE = /^(\+92|0092|0)3\d{9}$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const DAY = 24 * 60 * 60 * 1000;

export const normalisePhone = (p: string) => p.replace(/[\s()-]/g, "");

const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

/** Validates untrusted input. Returns cleaned data or a per-field error map. */
export function validateBooking(
  input: unknown
): { ok: true; data: BookingInput } | { ok: false; errors: BookingErrors } {
  const raw = (typeof input === "object" && input !== null ? input : {}) as Record<string, unknown>;
  const data: BookingInput = {
    name: str(raw.name, 80),
    phone: normalisePhone(str(raw.phone, 20)),
    vehicle: str(raw.vehicle, 40),
    date: str(raw.date, 10),
    area: str(raw.area, 20),
  };

  const errors: BookingErrors = {};
  if (data.name.length < 2) errors.name = "Please enter your name";
  if (!PHONE_RE.test(data.phone)) errors.phone = "Enter a mobile number like 03XX XXXXXXX";
  if (!(VEHICLES as readonly string[]).includes(data.vehicle)) errors.vehicle = "Select your vehicle";

  // Round-trip check: Date.parse rolls impossible dates like 2026-02-31 over into March.
  const parsed = DATE_RE.test(data.date) ? new Date(`${data.date}T00:00:00Z`) : null;
  if (!parsed || Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== data.date) {
    errors.date = "Pick your delivery date";
  } else {
    const t = parsed.getTime();
    const now = Date.now();
    // One day of slack either side covers time zones.
    if (t < now - 2 * DAY) errors.date = "Delivery date can't be in the past";
    else if (t > now + 366 * DAY) errors.date = "Pick a date within the next year";
  }
  if (!(AREAS as readonly string[]).includes(data.area)) errors.area = "Select your area";

  return Object.keys(errors).length ? { ok: false, errors } : { ok: true, data };
}

/** Local date as YYYY-MM-DD (for the date input's `min`). Call only in effects or handlers. */
export const todayISO = () => {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 10);
};
