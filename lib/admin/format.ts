/** Money arrives as an exact string and is only ever formatted, never calculated, in the browser. */
export function money(amount: string): string {
  const negative = amount.startsWith("-");
  const [whole, paisa = "00"] = amount.replace("-", "").split(".");
  const text = `Rs. ${whole.replace(/\B(?=(\d{3})+(?!\d))/g, ",")}${paisa.replace(/0+$/, "") ? `.${paisa.padEnd(2, "0")}` : ""}`;
  return negative ? `-${text}` : text;
}

// Written out by hand: asking the browser to format dates takes long on phones, and lists hold many of them.
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const short = (month: number) => (month === 8 ? "Sept" : MONTHS[month].slice(0, 3));
const text = (d: Date) => `${d.getUTCDate()} ${short(d.getUTCMonth())} ${d.getUTCFullYear()}`;

/** Pakistan is always 5 hours ahead of UTC, so its clock is read with the UTC methods after adding them. */
const inPakistan = (at: string | number) => new Date(new Date(at).getTime() + 5 * 3_600_000);

/** For a calendar date (YYYY-MM-DD): 5 Jan 2026. */
export const day = (value: string | null | undefined) => (value ? text(new Date(`${value}T00:00:00Z`)) : "–");

/** For a moment in time (ISO timestamp), shown in Pakistan time: 5 Jan 2026, 3:07 pm. */
export function dateTime(value: string | null | undefined) {
  if (!value) return "–";
  const d = inPakistan(value);
  const hour = d.getUTCHours();
  return `${text(d)}, ${hour % 12 || 12}:${String(d.getUTCMinutes()).padStart(2, "0")} ${hour < 12 ? "am" : "pm"}`;
}

export const dateOf = (value: string) => text(inPakistan(value));

/** January, from a calendar date. */
export const monthOf = (value: string) => MONTHS[Number(value.slice(5, 7)) - 1];

/** Today in Pakistan as YYYY-MM-DD. */
export const today = () => inPakistan(Date.now()).toISOString().slice(0, 10);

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
export const localInput = (at: string | number) => inPakistan(at).toISOString().slice(0, 16);
