/** Talks to the NestJS API. Every CRM request goes through here. */

export type FieldErrors = Record<string, string>;

export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
    readonly errors: FieldErrors = {}
  ) {
    super(message);
  }
}

const OFFLINE = "Can't reach the server. Check your connection and try again.";

// Several requests can hit an expired session at once; they all wait for a single refresh.
let refreshing: Promise<boolean> | null = null;
const refreshSession = () => {
  refreshing ??= fetch("/backend/auth/refresh", { method: "POST" })
    .then((r) => r.ok)
    .catch(() => false)
    .finally(() => {
      refreshing = null;
    });
  return refreshing;
};

function toLogin() {
  const here = window.location.pathname + window.location.search;
  // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- a full load clears all in-memory data
  window.location.assign(`/admin/login?next=${encodeURIComponent(here)}`);
}

export async function request(path: string, init: RequestInit & { auth?: boolean } = {}): Promise<Response> {
  const { auth = true, ...options } = init;
  const send = () =>
    fetch(`/backend${path}`, options).catch(() => {
      throw new ApiError(0, OFFLINE);
    });

  let res = await send();
  if (res.status === 401 && auth) {
    if (await refreshSession()) res = await send();
    if (res.status === 401) toLogin();
  }
  if (res.ok) return res;

  const body = (await res.json().catch(() => null)) as { message?: string; errors?: FieldErrors } | null;
  throw new ApiError(res.status, body?.message ?? (res.status >= 500 ? OFFLINE : "Something went wrong."), body?.errors);
}

const json = async <T>(res: Promise<Response>) => {
  const r = await res;
  return (r.status === 204 ? undefined : await r.json()) as T;
};

const withBody = (method: string, body: unknown): RequestInit =>
  body instanceof FormData
    ? { method, body }
    : { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body ?? {}) };

export const api = {
  get: <T>(path: string, signal?: AbortSignal) => json<T>(request(path, { signal })),
  post: <T>(path: string, body?: unknown, options?: { auth?: boolean }) => json<T>(request(path, { ...withBody("POST", body), ...options })),
  patch: <T>(path: string, body: unknown) => json<T>(request(path, withBody("PATCH", body))),
};

/** Fetches a file (PDF, CSV) with the name the API gives it. */
export async function getFile(path: string, signal?: AbortSignal) {
  const res = await request(path, { signal });
  const name = /filename="([^"]+)"/.exec(res.headers.get("content-disposition") ?? "")?.[1] ?? "download";
  return { name, blob: await res.blob() };
}

export const download = async (path: string) => {
  const { name, blob } = await getFile(path);
  saveFile(name, blob);
};

export function saveFile(name: string, blob: Blob) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

export const query = (params: Record<string, string | number | undefined | null>) => {
  const q = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) if (v !== undefined && v !== null && v !== "") q.set(k, String(v));
  const s = q.toString();
  return s ? `?${s}` : "";
};
