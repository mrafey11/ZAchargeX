import { NextResponse, type NextRequest } from "next/server";

const OPEN_PAGES = ["/admin/login", "/admin/forgot-password", "/admin/reset-password", "/admin/accept-invite"];

/**
 * Tells the API each visitor's address, for its rate limits. It would otherwise see one address for
 * everyone: this website's. The secret proves the request came from here.
 */
function toBackend(request: NextRequest) {
  const headers = new Headers(request.headers);
  // Never pass on a visitor's own version of these.
  headers.delete("x-website-secret");
  headers.delete("x-visitor-address");
  const secret = process.env.WEBSITE_PROXY_SECRET;
  const address = request.headers.get("x-real-ip") ?? request.headers.get("x-forwarded-for")?.split(",")[0].trim();
  if (secret && address) {
    headers.set("x-website-secret", secret);
    headers.set("x-visitor-address", address);
  }
  return NextResponse.next({ request: { headers } }); // then the rewrite in next.config.ts takes over
}

/**
 * Sends signed-out visitors to the login page before any CRM code loads.
 * This is a convenience only: the API checks the login and role on every request.
 */
export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  if (pathname.startsWith("/backend/") || pathname.startsWith("/d/")) return toBackend(request);
  if (OPEN_PAGES.includes(pathname) || request.cookies.has("zx_refresh")) return NextResponse.next();
  const login = new URL("/admin/login", request.url);
  if (pathname !== "/admin") login.searchParams.set("next", pathname + search);
  return NextResponse.redirect(login);
}

export const config = { matcher: ["/admin", "/admin/:path*", "/backend/:path*", "/d/:token"] };
