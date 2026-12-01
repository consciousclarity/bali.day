# bali.day

Map- and calendar-led guide to Bali: tours, destinations, ceremonies and events.
Bookings go out to partners (GetYourGuide, Klook, …) through affiliate links; the site takes no payments.

The previous WordPress site lives on at **wp.bali.day** (read-only reference and content source).

## Layout

```
apps/
  cms/   Payload 3 CMS (Next.js) — admin at /admin, REST API at /api
  web/   Astro site (server-rendered) — reads published content from the CMS
docker-compose.yml   VPS deployment (web + cms; Postgres from the shared stack)
```

### Content model (apps/cms/src/collections)

| Collection | Purpose |
|---|---|
| `tours` | Bookable experiences; `booking.url` is the affiliate link, `booking.provider` the partner |
| `destinations` | Regencies and towns (`parent` links a town to its regency), with map point |
| `events` | Ceremonies, festivals, markets; Gregorian dates plus Balinese `wuku` / `sasih` |
| `categories` | "Things to do" categories |
| `faqs` | Plan-your-trip answers, grouped by topic (rendered with FAQPage structured data) |
| `pages` | Free-form pages (about, contact, legal) |
| `media` | Images, converted to WebP with thumb / card / hero sizes |
| `redirects` | Old WordPress URL → new URL; the web app serves them as 301/302/410 |
| `users` | Admins and editors |

Every content item has `status` (draft / published / archived). The public API only returns `published`.
Text fields are localized: `en` (default), `id`, `de`, `fr` — change the list in `payload.config.ts`.
Items imported from WordPress keep `legacy.wpId` and `legacy.url` for redirects and audits.

## Local development

Requires Node 22 and a Postgres 16 database.

```bash
cp .env.example .env            # then fill in DATABASE_URI and PAYLOAD_SECRET
npm install
set -a; . ./.env; set +a
npm run migrate -w apps/cms     # create the schema
npm run dev:cms                 # http://localhost:3001/admin  (first visit creates the admin user)
npm run dev:web                 # http://localhost:4321
```

Schema changes: edit a collection, then `npm run migrate:create -w apps/cms -- <name>` and commit the migration.
Production applies pending migrations automatically on start.

## Deployment (Hostinger VPS)

- Database `bali_day` and user `bali_day_app` already exist on `shared-postgres` (`/home/deploy/shared`).
- Put the real environment in `/opt/bali.day/.env` on the server (never in Git).
- `docker compose up -d --build` from the repo checkout.
- Host Caddy routes `bali.day` → `127.0.0.1:4400` (web) and `cms.bali.day` → `127.0.0.1:4401` (cms).
- DNS for bali.day is at Spaceship; switch `@`/`www` to the VPS only at launch.

## Placeholder

The `placeholder` branch holds the static coming-soon page that bali.day shows until launch.
