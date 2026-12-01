# Muntigunung website + CMS (preview)

English-language B2B catalogue website for Muntigunung (Munti Batik, Munti Kriya, Munti Boga, Munti Lelana),
with an admin panel to manage all content. Prices are never shown: buyers build a **Quote List** and send one
**Request a quote**, which is split and routed to each enterprise's team.

- **Next.js 16** (App Router, TypeScript) + **Tailwind CSS v4**, font Plus Jakarta Sans
- **Payload CMS 3** runs inside the same Next.js app → admin panel at **`/admin`**
- **SQLite** for the local preview (switch to Postgres for production, see below)
- Quote List state: Zustand + localStorage · forms validated with Zod on the server
- Email via **Resend** (optional; without an API key emails are logged to the console)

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

## Production (Vercel)

SQLite files and local `/media` uploads don't persist on Vercel. Before going live:

1. Database → Postgres (e.g. Neon/Vercel Postgres): `npm i @payloadcms/db-postgres`, swap `sqliteAdapter` for
   `postgresAdapter` in `src/payload.config.ts`, set `DATABASE_URL`.
2. Media → `@payloadcms/storage-vercel-blob` (or S3/R2) so uploaded images persist.
3. Set env vars from `.env.example` in Vercel, then run the seed once against the production DB.
