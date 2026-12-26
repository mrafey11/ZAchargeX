const TZ = "Asia/Karachi";

/** Money arrives as an exact string and is only ever formatted, never calculated, in the browser. */
export function money(amount: string): string {
  const negative = amount.startsWith("-");
  const [whole, paisa = "00"] = amount.replace("-", "").split(".");
  const text = `Rs. ${whole.replace(/\B(?=(\d{3})+(?!\d))/g, ",")}${paisa.replace(/0+$/, "") ? `.${paisa.padEnd(2, "0")}` : ""}`;
  return negative ? `-${text}` : text;
}

/** For a calendar date (YYYY-MM-DD). */
export const day = (value: string | null | undefined) =>
  value ? new Date(`${value}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }) : "–";

/** For a moment in time (ISO timestamp), shown in Pakistan time. */
export const dateTime = (value: string | null | undefined) =>
  value
    ? new Date(value).toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit", hour12: true, timeZone: TZ })
    : "–";

export const dateOf = (value: string) => new Date(value).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: TZ });

/** Today in Pakistan as YYYY-MM-DD. */
export const today = () => new Date().toLocaleDateString("en-CA", { timeZone: TZ });

export const sentence = (value: string) => {
  const text = value.replaceAll("_", " ");
  return text.charAt(0).toUpperCase() + text.slice(1);
};

export function addDays(value: string, days: number) {
  const d = new Date(`${value}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

/** A moment as a value for <input type="datetime-local">, in Pakistan time (always UTC+5). */
export const localInput = (at: string | number) => new Date(new Date(at).getTime() + 5 * 3_600_000).toISOString().slice(0, 16);
