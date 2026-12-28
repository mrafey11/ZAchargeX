# ZA ChargeX website and CRM

Two things in one Next.js project:

- the **public website**: home, services, about, how it works, safety, service area, FAQ, booking, and campaign pages at `/c/...`
- the **staff CRM** at `/admin`, for signed-in staff only

All data comes from the separate `zachargex-backend` project. This one holds no database and no keys to it.

## Run it on your computer

Start the backend first (see its README). Then, with Node.js 24:

```bash
npm install
cp .env.example .env.local
npm run dev               # http://localhost:3000
```

Sign in to the CRM at http://localhost:3000/admin/login with the admin you created in the backend.

## Settings (`.env.local`)

| Name | What it is |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | The website's public address, used for the sitemap and link previews |
| `BACKEND_URL` | Where the backend runs, for example `http://localhost:4000` |
| `WEBSITE_PROXY_SECRET` | The same long random value as in the backend. Lets the website tell the backend each visitor's address, for its rate limits. Optional on your own computer |

The first two are read **when the site is built**. After changing any of them, deploy again.

The browser never talks to the backend directly. The website passes `/backend/*` on to it, which keeps login cookies on one address.

## Going live

1. Put the backend online first.
2. In this website's Vercel project, set all three settings for Production.
3. Push to `main`. Vercel builds and publishes it.
4. Set `FRONTEND_URL` in the backend to this website's address.
5. Open `/backend/health` on the live website. It should say `"throughWebsite":true`. If not, `WEBSITE_PROXY_SECRET` differs between the two projects.
6. Add a business email address in `lib/site.ts`. While it is empty, the website shows no email.

The website reads its cars, charger types and packages from the backend when it is built, and again every hour. **Always publish the backend first**, or the build stops.

Private PDF links sent on WhatsApp open at `/d/...`, which is also passed on to the backend.

## Where things are

| Path | What |
|---|---|
| `app/(site)`, `components/` | Public pages |
| `lib/site.ts`, `lib/content.ts` | Phone, WhatsApp, email and most of the website's text |
| `components/campaigns` | Campaign banner, homepage section, popup and enquiry form |
| `app/admin`, `components/admin`, `lib/admin` | The CRM |

Two rules to keep:

- **No prices on the public website, or in this repository.** It is public. Package prices live only in the backend's database.
- **Keep the CRM separate.** Public pages never import from `components/admin` or `lib/admin`, and never link to `/admin`. CRM pages are marked `noindex`.

## Checks

```bash
npm run lint
npm run build
```

`AGENTS.md` explains where this version of Next.js differs from older ones.
