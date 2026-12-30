import { NextResponse, type NextRequest } from "next/server";

/**
 * Tells the API each visitor's address, for its rate limits. It would otherwise see one address for
 * everyone: this website's. The secret proves the request came from here.
 */
export function proxy(request: NextRequest) {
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

export const config = { matcher: ["/backend/:path*", "/d/:token"] };
