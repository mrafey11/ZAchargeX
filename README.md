# ZA ChargeX website and CRM

Two things in one Next.js project:

- the **public website**: home, how it works, safety, service area, FAQ, booking, and campaign pages at `/c/...`
- the **staff CRM** at `/admin`, for signed-in staff only

All data comes from the separate `zachargex-backend` project. This one holds no secrets and no database.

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

Both are read **when the site is built**. After changing one, build again.

The browser never talks to the backend directly. The website passes `/backend/*` on to it, which keeps login cookies on one address.

## Going live

1. Put the backend online first.
2. Set both settings in your hosting's build settings.
3. Build with `npm run build` and start with `npm run start`, or connect the repository to a host such as Vercel.
4. Set `FRONTEND_URL` in the backend to this website's address.
5. Replace the placeholder email address in `lib/site.ts`.

## Where things are

| Path | What |
|---|---|
| `app/(site)`, `components/` | Public pages |
| `lib/site.ts`, `lib/content.ts` | Phone, WhatsApp, email and most of the website's text |
| `components/campaigns` | Campaign banner, homepage section, popup and enquiry form |
| `app/admin`, `components/admin`, `lib/admin` | The CRM |

Two rules to keep:

- **No prices on the public website.** `/pricing` redirects to `/book`.
- **Keep the CRM separate.** Public pages never import from `components/admin` or `lib/admin`, and never link to `/admin`. CRM pages are marked `noindex`.

## Checks

```bash
npm run lint
npm run build
```

`AGENTS.md` explains where this version of Next.js differs from older ones.
