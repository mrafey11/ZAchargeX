import { isEmail, isMobile } from "./public-form";

// The API (zachargex-backend/src/bookings/bookings.dto.ts) has the final say on these rules.
// They are repeated here so people see problems before sending.

export const VEHICLES = ["Omoda E5", "Jaecoo J7 PHEV", "Other EV / PHEV"] as const;
export const AREAS = ["Islamabad", "Rawalpindi"] as const;
export const CHARGER_INTERESTS = ["I already have a charger", "I need a charger too", "Not sure yet"] as const;

export type BookingInput = {
  name: string;
  phone: string;
  email: string;
  vehicle: string;
  deliveryDate: string; // YYYY-MM-DD
  area: string;
  address: string;
  chargerInterest: string;
  message: string;
};

export type BookingErrors = Partial<Record<keyof BookingInput, string>>;

/** Today in Pakistan as YYYY-MM-DD. Call only in effects or handlers. */
export const todayISO = () => new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Karachi" });

/** Problems in the order the fields appear, so the first one can be focused. */
export function checkBooking(f: BookingInput): BookingErrors {
  const errors: BookingErrors = {};
  if (f.name.trim().length < 2) errors.name = "Please enter your name";
  if (!isMobile(f.phone)) errors.phone = "Enter a mobile number like 03XX XXXXXXX";
  if (f.email.trim() && !isEmail(f.email.trim())) errors.email = "Enter a valid email address";
  if (!f.vehicle) errors.vehicle = "Select your vehicle";
  // The browser's date field only ever gives a real date or nothing.
  if (!f.deliveryDate) errors.deliveryDate = "Pick your delivery date";
  else if (f.deliveryDate < todayISO()) errors.deliveryDate = "Delivery date can't be in the past";
  if (!f.area) errors.area = "Select your area";
  return errors;
}
