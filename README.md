# Muntigunung website + CMS (preview)

English-language B2B catalogue website for Muntigunung (Munti Batik, Munti Kriya, Munti Boga, Munti Lelana),
with an admin panel to manage all content. Prices are never shown: buyers build a **Quote List** and send one
**Request a quote**, which is split and routed to each enterprise's team.

- **Next.js 16** (App Router, TypeScript) + **Tailwind CSS v4**, font Plus Jakarta Sans
- **Payload CMS 3** runs inside the same Next.js app → admin panel at **`/admin`**
- **SQLite** for the local preview (switch to Postgres for production, see below)
- Quote List state: Zustand + localStorage · forms validated with Zod on the server
- Email via **SMTP** (e.g. Gmail app password) or **Resend** (optional; without either, emails are logged to the console). The delivery result of every email is saved in the inquiry's *Internal notes* in `/admin`

## Run locally

```bash
npm install
cp .env.example .env        # then fill PAYLOAD_SECRET
npm run seed                # creates the database, demo content, images and admin user
npm run dev                 # http://localhost:3000  ·  admin: http://localhost:3000/admin
```

Default preview admin (change it after the first login): `admin@muntigunung.local` / `muntigunung-preview`.

`npm run seed -- --fresh` wipes the catalogue and re-imports it. Seed photos live in `seed-assets/`
(extracted from the existing PDF catalogues and the Airbnb listing).

## What the team can manage in `/admin`

| Menu | Content |
|---|---|
| Catalogue → Products | Name, code, descriptions, material, size, lead time, care, images, colours/options (with swatch & image), finishes, MOQ, “good for” tags, featured/new, published/hidden |
| Catalogue → Categories / Enterprises | Category list per enterprise; enterprise story, colour, highlights, process steps, **inquiry email** (routing) and WhatsApp |
| Munti Lelana → Experiences | Treks and visits, itinerary, inclusions, group size, gallery |
| Inbox → Inquiries | Every quote request, trek inquiry and contact message, with status (New → In progress → Quote sent → Confirmed/Closed) and internal notes |
| Pages | Home page, Impact & About, For business (tabs + starter sets) |
| Settings | Announcement bar, ticker, addresses, office hours, socials, team accounts |

## Pages

`/` · `/shop` (filters in URL, search, sort) · `/shop/[batik|kriya|boga]` · `/product/[slug]` ·
`/quote` · `/quote/request` · `/quote/sent` · `/business` · `/experiences` · `/impact` · `/about` · `/contact` ·
`/sitemap.xml` · `/robots.txt`. Old URLs (`/trekking-packages`, `/about-2`, `/production-visit`, …) redirect.

## Inquiry routing

`submitQuote` groups items by enterprise and sends **one email per team** with only that team's items (flagging
items below MOQ), plus a confirmation to the buyer. References: `MG-YYMMDD-XXXX` (quotes), `ML-…` (treks),
`MC-…` (contact). Recipient = `INQUIRY_TO_<TEAM>` env var if set, otherwise the enterprise's *Inquiry email* in the
CMS. Anti-spam: honeypot field + simple per-IP rate limit.

## Deploy to Vercel

Locally the app uses SQLite + the `/media` folder. On Vercel it switches automatically to **Postgres** (when
`DATABASE_URL` starts with `postgres://`) and **Vercel Blob** (when `BLOB_READ_WRITE_TOKEN` is set).

1. Vercel project → **Storage** → create a **Neon (Postgres)** database and connect it to the project
   (adds `DATABASE_URL`). Create a **Blob** store and connect it too (adds `BLOB_READ_WRITE_TOKEN`).
   **Supabase instead of Neon:** Supabase → Connect → use the **Transaction pooler** string (port 6543) as
   `DATABASE_URL` on Vercel and the **Session pooler** string (port 5432) for `npm run seed`. Don't use the
   "Direct connection" (IPv6 only). URL-encode special characters in the password. `vercel.json` pins functions
   to `bom1` (Mumbai) to sit next to the database; change it if the database is in another region.
2. Project → Settings → Environment Variables: add `PAYLOAD_SECRET` (long random string) and
   `NEXT_PUBLIC_SITE_URL` (the site URL). Optional: `SMTP_HOST`/`SMTP_PORT`/`SMTP_USER`/`SMTP_PASS` or `RESEND_API_KEY`, and `INQUIRY_*` (see `.env.example`).
3. Fill the production database once from your computer (creates tables, uploads photos to Blob, creates admin):

   ```powershell
   $env:DATABASE_URL="postgres://…"          # from Vercel → Storage → Neon → .env.local tab
   $env:BLOB_READ_WRITE_TOKEN="vercel_blob_rw_…"
   npm run seed
   ```

   Run the same command again after changing collections/fields, so the database tables are updated.
4. Redeploy on Vercel.
