import { emailError, isMobile } from "./public-form";

// The API (zachargex-backend/src/bookings/bookings.dto.ts) has the final say on these rules.
// They are repeated here so people see problems before sending.
// Cars, charger types and packages are listed only in the backend: see lib/options.ts.

export type PackageKey = "labour" | "material" | "full";
export type PackageOption = { key: PackageKey; name: string; bestFor: string; includes: string[] };
export type Options = { cars: { brand: string; vehicles: string[] }[]; chargers: number[]; packages: PackageOption[] };

export const OTHER_VEHICLE = "Other";
export const NOT_SURE = { key: "not_sure", name: "Not sure, please advise me" } as const;
export const AREAS = ["Islamabad", "Rawalpindi"] as const;
export const CHARGER_INTERESTS = ["I already have a charger", "I need a charger too", "Not sure yet"] as const;

export type BookingInput = {
  name: string;
  phone: string;
  email: string;
  vehicle: string;
  vehicleOther: string;
  chargerKw: string;
  packageKey: string;
  deliveryDate: string; // YYYY-MM-DD
  area: string;
  address: string;
  chargerInterest: string;
  message: string;
};

export type BookingErrors = Partial<Record<keyof BookingInput, string>>;

/**
 * Today in Pakistan as YYYY-MM-DD. Call only in effects or handlers.
 * Pakistan is always 5 hours ahead of UTC. (Asking the browser for the time zone takes about half a second on slow phones.)
 */
export const todayISO = () => new Date(Date.now() + 5 * 3600_000).toISOString().slice(0, 10);

/** Problems in the order the fields appear, so the first one can be focused. */
export function checkBooking(f: BookingInput): BookingErrors {
  const errors: BookingErrors = {};
  if (f.name.trim().length < 2) errors.name = "Please enter your name";
  if (!isMobile(f.phone)) errors.phone = "Enter a mobile number like 03XX XXXXXXX";
  const email = emailError(f.email);
  if (email) errors.email = email;
  if (!f.vehicle) errors.vehicle = "Select your vehicle";
  else if (f.vehicle === OTHER_VEHICLE && f.vehicleOther.trim().length < 2) errors.vehicleOther = "Tell us which car it is";
  // The browser's date field only ever gives a real date or nothing.
  if (!f.deliveryDate) errors.deliveryDate = "Pick your delivery date";
  else if (f.deliveryDate < todayISO()) errors.deliveryDate = "Delivery date can't be in the past";
  if (!f.chargerKw) errors.chargerKw = "Select your charger type";
  if (!f.packageKey) errors.packageKey = "Select a package";
  if (!f.area) errors.area = "Select your area";
  return errors;
}
