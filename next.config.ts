import type { NextConfig } from "next";

// Where the NestJS API runs. Read when the site is built, so set it in the hosting build settings too.
const missing = ["BACKEND_URL", "WEBSITE_PROXY_SECRET"].filter((name) => !process.env[name]);
if (process.env.VERCEL_ENV === "production" && missing.length) {
  // Stops the deployment and keeps the current site online, instead of publishing one whose booking form can't send.
  throw new Error(`Set ${missing.join(" and ")} in the Vercel project settings, then deploy again. See README.md.`);
}
const BACKEND_URL = (process.env.BACKEND_URL ?? "http://localhost:4000").replace(/\/+$/, "");

const nextConfig: NextConfig = {
  // The browser only ever talks to this site; /backend/* is passed on to the API.
  // That keeps login cookies first-party on any hosting.
  rewrites: async () => [
    { source: "/backend/:path*", destination: `${BACKEND_URL}/:path*` },
    // The private PDF links sent to customers on WhatsApp.
    { source: "/d/:token", destination: `${BACKEND_URL}/public/documents/:token` },
  ],
  redirects: async () => [
    // Sends signed-out visitors to the login page before any CRM code loads. A convenience only: the API checks
    // the login and role on every request. As a rule here it needs no server function, so CRM pages open faster.
    { source: "/admin", missing: [{ type: "cookie", key: "zx_refresh" }], destination: "/admin/login", permanent: false },
    {
      source: "/admin/:page((?!(?:login|forgot-password|reset-password|accept-invite)$).+)",
      missing: [{ type: "cookie", key: "zx_refresh" }],
      destination: "/admin/login?next=/admin/:page",
      permanent: false,
    },
    // The price page is gone for good; old links and search results land on the quote form.
    { source: "/pricing/:path*", destination: "/book", permanent: true },
  ],
  headers: async () => [
    {
      source: "/admin/:path*",
      headers: [
        { key: "X-Robots-Tag", value: "noindex, nofollow" },
        { key: "X-Frame-Options", value: "DENY" },
        { key: "Referrer-Policy", value: "same-origin" },
      ],
    },
  ],
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    // A stray package-lock.json in the parent folder confuses root detection.
    root: __dirname,
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
