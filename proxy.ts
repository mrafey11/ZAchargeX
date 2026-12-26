import { NextResponse, type NextRequest } from "next/server";

const OPEN_PAGES = ["/admin/login", "/admin/forgot-password", "/admin/reset-password"];

/**
 * Sends signed-out visitors to the login page before any CRM code loads.
 * This is a convenience only: the API checks the login and role on every request.
 */
export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  if (OPEN_PAGES.includes(pathname) || request.cookies.has("zx_refresh")) return NextResponse.next();
  const login = new URL("/admin/login", request.url);
  if (pathname !== "/admin") login.searchParams.set("next", pathname + search);
  return NextResponse.redirect(login);
}

export const config = { matcher: ["/admin", "/admin/:path*"] };
