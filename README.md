# bali.day

Map- and calendar-led guide to Bali: tours, destinations, ceremonies and events.
Bookings go out to partners (GetYourGuide, Klook, …) through affiliate links; the site takes no payments.

The previous WordPress site lives on at **wp.bali.day** (read-only reference and content source).

## Layout

```
apps/
  cms/   Payload 3 CMS (Next.js) — admin at /admin, REST API at /api
  web/   Astro site (server-rendered) — reads published content from the CMS
deploy/vps.compose.yml   VPS deployment (web + cms; Postgres from the shared stack)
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

- Deployed as Docker project `bali-day` through Hostinger's Docker manager using `deploy/vps.compose.yml`.
  Every push to `main` runs `.github/workflows/images.yml` (typecheck + `i18n-check`), then builds and publishes
  `ghcr.io/consciousclarity/bali-day-cms` and `ghcr.io/consciousclarity/bali-day-web` tagged `:latest` and `:sha-<short>`.
  Redeploying in Hostinger pulls `:latest` (or set `IMAGE_TAG=sha-<short>` to pin/roll back).
- Postgres: database `bali_day`, user `bali_day_app` on `shared-postgres` (`/home/deploy/shared`).
- Secrets (`DATABASE_URI`, `PAYLOAD_SECRET`) live only in the project's environment on the server.
- Host Caddy: `cms.bali.day` → `127.0.0.1:4401`; `bali.day` → `127.0.0.1:4400`; `stats.bali.day` → `127.0.0.1:4410` (Umami, Docker project `bali-day-stats`, site file `/etc/caddy/sites/stats.bali.day.caddy`).
- Analytics: set `UMAMI_WEBSITE_ID` in the bali-day project environment to switch the tracker on.
- `WP_IMPORT=true` imports locations, tours, featured images and old-URL redirects from wp.bali.day on start
  (idempotent, everything as draft). Set it back to `false` afterwards.

## Placeholder

The `placeholder` branch holds the static coming-soon page that bali.day shows until launch.

## Navigation

`apps/web/src/components/SiteHeader.astro` + `apps/web/src/lib/nav.ts`. The menu is built from published CMS content
(cached 5 min) and hides sections that have nothing to show:

- **Things to do**: tour categories (only those with tours) + all tours; `/tours/?category=<slug>` filters.
- **Events**: `/events/` monthly calendar.
- **Destinations**: Bali regencies with their towns, and "Beyond Bali" (top-level destinations without a regency).
- **Plan your trip**: appears once the pages listed in `PLAN_PAGES` are published (and FAQ once FAQs exist).
- **Map**: `/map/` date-aware Bali map (ceremonies, notices, BMKG weather, volcanoes, temples, destinations, tours), fed by `/map.json`.
- **Search**: `/search/?q=` over tours, destinations and events.

`tools/navtest.py` runs Playwright checks (desktop/tablet/mobile, keyboard, Escape, tap targets) against a local build.
`tools/categorise.py` and `tools/apply_cats.py` are the one-off scripts that created and assigned the tour categories.
