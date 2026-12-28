import { cacheLife } from "next/cache";
import type { Options } from "./booking";

/**
 * Cars, charger types and packages, from the backend. That is the only place they are listed.
 * Checked again every hour. If the backend can't be reached, the last good copy stays online.
 */
export async function getOptions(): Promise<Options> {
  "use cache";
  cacheLife({ stale: 300, revalidate: 3600, expire: 30 * 24 * 3600 });
  const url = (process.env.BACKEND_URL ?? "http://localhost:4000").replace(/\/+$/, "");
  const res = await fetch(`${url}/public/options`, { signal: AbortSignal.timeout(20_000) });
  if (!res.ok) throw new Error(`The backend did not return the booking options (${res.status}). Publish and start the backend first.`);
  return res.json();
}
