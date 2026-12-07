# Peak Pals Adventures website

Website and admin panel for **Peak Pals Adventures**: guided hikes, fitness bootcamps and virtual run challenges in and around Nairobi.

- **Public site:** home, events (with filters), event pages with booking, activities, memories (photo/video albums), merch shop with ordering, about, team building, privacy policy, terms.
- **Admin panel (`/admin`):** analytics dashboard, events, bookings (mark paid, cancel, CSV export), memories (drag-and-drop photo and video uploads), merch shop (add, edit and remove items; manage orders), team-building enquiries, newsletter subscribers, admin accounts.
- **Stack:** Next.js 15 (App Router) · React 19 · Tailwind CSS 4 · PostgreSQL 16 · Drizzle ORM · Docker.

---

## Quick start with Docker (recommended)

You need Docker Desktop (Windows/Mac) or Docker Engine (Linux).

```bash
cp .env.example .env
# Edit .env: set POSTGRES_PASSWORD, AUTH_SECRET, ADMIN_EMAIL and ADMIN_PASSWORD
docker compose up -d --build
```

Open **http://localhost:3000**. The admin panel is at **http://localhost:3000/admin**; sign in with `ADMIN_EMAIL` / `ADMIN_PASSWORD`.

On first start the app automatically:

1. creates the database tables (migrations),
2. creates the first admin account from `ADMIN_EMAIL` / `ADMIN_PASSWORD`,
3. if `SEED_DEMO=true`, adds sample events and a "Trail Moments" album with the starter photos (only when the database is empty).

Generate a strong `AUTH_SECRET` with `openssl rand -base64 48`.

## Production on a VPS with Nginx Proxy Manager

This is the recommended production setup: a Linux server running Docker, with
[Nginx Proxy Manager](https://nginxproxymanager.com) (NPM) in front for HTTPS. It uses
`docker-compose.prod.yml`, which:

- publishes **no ports** to the internet: NPM reaches the site over the shared `proxy` Docker network
  (Docker-published ports bypass UFW, so this matters),
- forces secure cookies and turns demo content off by default,
- runs a **backup** container that saves the database and uploads every night.

### How updates reach the server

The server is too small to build the site, so the work is split:

1. **GitHub builds.** On every push to `master`, GitHub Actions (`.github/workflows/build-image.yml`) builds
   the Docker image and stores it in GitHub's container registry as `ghcr.io/lewiss-n/peakpals:latest`
   (plus `:sha-<commit>` for each version). It doesn't touch the server.
2. **The server fetches.** Every 5 minutes, `scripts/auto-update.sh` checks for a newer `:latest`. If there
   is one, it pulls it, restarts the site and waits for it to report healthy. If the new version doesn't
   come up healthy, the script **rolls back** to the previous one by itself and skips that version until a
   newer one is built. Everything is logged to `~/apps/peak-pals/auto-update.log`.

So a change goes live about 5 to 10 minutes after you push: the build time plus the next check.

### One-time setup

Before you start: the server has Docker, Nginx Proxy Manager is running on the `proxy` network, and your
domain's DNS has `A` records for `@` and `www` pointing at the server's IP.

**1. Build the first image.** Commit and push to `master`, then wait for the run in the repository's
**Actions** tab to go green (about 5 minutes the first time).

**2. Copy the server files.** From the project folder on your computer:

```bash
ssh hiker@YOUR_SERVER_IP "mkdir -p ~/apps/peak-pals/scripts"
scp docker-compose.prod.yml hiker@YOUR_SERVER_IP:~/apps/peak-pals/
scp scripts/auto-update.sh scripts/install-auto-update.sh scripts/backup-loop.sh hiker@YOUR_SERVER_IP:~/apps/peak-pals/scripts/
scp .env.production.example hiker@YOUR_SERVER_IP:~/apps/peak-pals/.env
```

Copy these again only if you change them in the repo. Normal code changes don't need it.

**3. Fill in the settings** on the server:

```bash
ssh hiker@YOUR_SERVER_IP
nano ~/apps/peak-pals/.env      # fill in every value; make secrets with: openssl rand -base64 48
chmod 600 ~/apps/peak-pals/.env
```

**4. Let the server read the image.** The image is private, so the server needs a read-only GitHub token:
on GitHub go to **Settings → Developer settings → Personal access tokens → Tokens (classic) → Generate new
token**, tick only **`read:packages`**, and set an expiry. Then on the server:

```bash
docker login ghcr.io -u YOUR_GITHUB_USERNAME     # paste the token as the password
```

Docker saves it in `~/.docker/config.json`; that token can only download images. When it expires, the log
says the pull failed: make a new token and run `docker login` again. (Alternatively, make the package public
under your GitHub profile → **Packages** → `peakpals` → **Package settings**. The image holds the built site,
no secrets, so this is safe and removes the need for a token.)

**5. Start the site and switch on automatic updates:**

```bash
cd ~/apps/peak-pals
bash scripts/install-auto-update.sh     # adds the 5-minute check to cron
scripts/auto-update.sh                  # first run: pulls the image and starts everything
```

**6. Add the site in Nginx Proxy Manager** (Hosts → Proxy Hosts → Add Proxy Host):

| Tab | Setting |
|---|---|
| Details | Domain names: `peakpals.co.ke`, `www.peakpals.co.ke` · Scheme: `http` · Forward hostname: `peakpals-web` · Forward port: `3000` · **Block common exploits** on · **Websockets support** on |
| SSL | Request a new SSL certificate · **Force SSL** · **HTTP/2 support** · **HSTS enabled** |
| Advanced | `client_max_body_size 250m;` (so video uploads aren't cut off) |

Open `https://your-domain`, then `/admin` and sign in with `ADMIN_EMAIL` / `ADMIN_PASSWORD`. Change the
password under **Admin → Settings**. Check the log for `[launch-check]` warnings about placeholder values:

```bash
cd ~/apps/peak-pals && docker compose -f docker-compose.prod.yml logs web | grep -E "bootstrap|launch-check"
```

### Day to day

| To… | Do this |
|---|---|
| Release a change | Push to `master`. It's live within about 10 minutes. |
| Update right now | On the server: `~/apps/peak-pals/scripts/auto-update.sh` |
| See what happened | `tail -n 30 ~/apps/peak-pals/auto-update.log` |
| Change a setting in `.env` | `cd ~/apps/peak-pals && docker compose -f docker-compose.prod.yml up -d` |
| Go back to an older version | In `.env` set `WEB_IMAGE=ghcr.io/lewiss-n/peakpals:sha-<commit>` (the tags are listed in the Actions run summary), then `docker compose -f docker-compose.prod.yml up -d`. Automatic updates pause while a version is pinned; remove the line to resume. |
| Stop automatic updates | `crontab -l \| grep -v peakpals-auto-update \| crontab -` |

Database migrations run automatically when the site starts.

### Backups

The `backup` container writes to `~/apps/peak-pals/backups` every night at `BACKUP_TIME` (default 02:30),
and once on start-up if today's backup hasn't run:

- `backups/db/peakpals-<date>.dump`: the database, kept `DB_KEEP_DAYS` (default 14)
- `backups/uploads/uploads-<date>.tar.gz`: all photos and videos, kept `UPLOADS_KEEP_DAYS` (default 3)

Check it's working: `docker compose -f docker-compose.prod.yml logs backup`.

**Keep a copy off the server.** If the droplet is lost, so is `./backups`. Turn on DigitalOcean's weekly
droplet backups, and/or copy the folder to your computer regularly:

```bash
scp -r hiker@YOUR_SERVER_IP:~/apps/peak-pals/backups ./peak-pals-backups
```

**Restore** (replaces the current data):

```bash
cd ~/apps/peak-pals
C="docker compose -f docker-compose.prod.yml"
# database
$C exec -T db pg_restore -U peakpals -d peakpals --clean --if-exists --no-owner < backups/db/peakpals-YYYY-MM-DD_HHMM.dump
# uploads (the volume is named peakpals_uploads)
docker run --rm -v peakpals_uploads:/restore -v "$PWD/backups:/backups:ro" alpine \
  tar -xzf /backups/uploads/uploads-YYYY-MM-DD_HHMM.tar.gz -C /restore
$C restart web
```

### Servers without Nginx Proxy Manager

The plain `docker-compose.yml` includes an optional [Caddy](https://caddyserver.com) proxy that gets HTTPS
certificates automatically. Set `DOMAIN`, `SITE_URL=https://…`, `COOKIE_SECURE=true` and `SEED_DEMO=false`
in `.env`, then run `docker compose --profile https up -d --build`. Ports 80 and 443 must be free.
Without the profile, the site only listens on `127.0.0.1:3000` (for local use).

---

## Deploy a demo on Vercel

Everything works on Vercel: bookings, merch orders, the admin panel, analytics, and photo and video uploads. Uploads are stored in **Vercel Blob** and data in a **Neon Postgres** database, both free to start and both added from the Vercel dashboard.

1. **Put the project on GitHub** (a private repository is fine). The easiest way on Windows is [GitHub Desktop](https://desktop.github.com): *File → Add local repository* → choose the `peak-pals` folder → *Publish repository*. `.env` and uploads are ignored and won't be uploaded.
2. In [Vercel](https://vercel.com/new), click **Add New → Project** and import the repository.
3. Before clicking **Deploy**, open **Environment Variables** and paste in the contents of `vercel-env-variables.txt` (in the folder above `peak-pals`) (Vercel accepts a whole `.env` file pasted at once). You need `AUTH_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` and `SEED_DEMO=true`.
4. Click **Deploy**. The first deployment **will stop** with "No database connected". This is expected.
5. In the project, open **Storage**:
   - **Create Database → Neon (Postgres)**, region **Frankfurt (eu-central-1)**, and connect it to the project.
   - **Create → Blob**, set access to **Public**, and connect it to the project. (A private Blob store causes "Cannot use public access on a private store" during the build.)
6. Open **Deployments** and click **Redeploy** on the latest one.

During each build, `scripts/setup.ts` creates or updates the database tables, creates the admin account and, with `SEED_DEMO=true`, adds the demo events, merch and photo album. Open the deployment URL, and `/admin` to sign in.

Notes:
- The project runs in Vercel's Frankfurt region (`vercel.json`), next to the database, for the fastest response from Nairobi.
- Demo events are dated from the day they are first added (the coming Saturdays). They are only added once, so after a few weeks they move into the past. Edit their dates in **Admin → Events**, or add new events.
- When you go live, add your domain under **Settings → Domains**. Set `SEED_DEMO=false` once you've replaced the demo content.
- On Vercel, photos and videos upload straight from the browser to Blob storage (no 4.5 MB limit), then photos are resized automatically.

---

## Before launch: things to fill in

| Where | What |
|---|---|
| `.env` on the server | `SITE_EMAIL`, `SITE_PHONE`, `SITE_WHATSAPP`, `MPESA_PAYBILL` and the social links (`INSTAGRAM_URL`, `TIKTOK_URL`, `FACEBOOK_URL`). Until set, the site shows placeholders and the log prints a `[launch-check]` warning. Unset social links are hidden. |
| **Admin → Terms & conditions** and **Admin → Refund policy** | Fill in `[X hours/days]` and the liability wording. Have an advocate review the terms, refund policy and privacy policy. |
| `src/app/(site)/privacy/page.tsx` | Retention periods and any other wording in `[brackets]`. |
| Sample events (`SEED_DEMO=true`) | The seven demo events use realistic Kenyan trails, but **prices, meeting points and instructors are placeholders**. Edit or delete them in the admin panel, or start with `SEED_DEMO=false` for an empty calendar. |
| Sample merch (`SEED_DEMO=true`) | Six starter items (tee, hoodie, cap, bottle, buff, tote) with **placeholder prices** and branded illustrations instead of photos. Edit, add photos or remove them in **Admin → Merch shop**. |
| Photos | Replace or add albums in **Admin → Memories** with real photos from your events. Add cover photos to events in **Admin → Events**. |

---

## Using the admin panel

- **Dashboard:** visitors, page views, bookings, conversion rate, confirmed and pending revenue, traffic chart, top pages, traffic sources, devices, browsers, and how full each upcoming event is. Switch between the last 7, 30 and 90 days.
- **Events:** create, edit, unpublish or delete events. Set activity type, difficulty (Easy / Moderate / Difficult), location type (Near Nairobi / Out of Nairobi / Virtual), price in KES, number of spots, trail stats, what's included, what to bring, and a cover photo.
- **Bookings:** every booking gets a reference (e.g. `PP-3F9A1C`). When the M-Pesa payment arrives, click **Mark paid**. Cancelling a booking frees up its spots. Expand a booking to see participants, ages, guardian details for under-18s and photo consent. **Export CSV** produces a list for guides on the day.
- **Memories:** create an album, then drag in photos (JPG/PNG/WebP up to 25 MB, auto-resized to WebP) and videos (MP4/WebM/MOV up to 200 MB). Add captions and descriptions, pick the cover, link the album to an event.
- **Merch shop:** add, edit and remove items: name, category, price, sizes, colours, photos (the first is the main one; reorder with the arrows), in stock / sold out, featured (shown first and on the home page) and visible. Items without photos show a branded illustration. The **Orders** tab lists every order with its reference (e.g. `PM-4C2A9E`), delivery choice and address. Move each order from **Mark paid** to **Mark delivered**, or cancel it. Export orders as CSV.
- **Enquiries:** team-building requests, with New / Contacted / Closed status.
- **Subscribers:** newsletter sign-ups, with CSV export.
- **Settings:** change your password and add more admin accounts.

### Booking rules built in

- Participants must be **13 or older**.
- If anyone in a booking is under 18, a parent or guardian's name, phone and consent are required.
- Data protection consent and terms acceptance are required. Photo/video consent is optional and stored per booking.
- Spots can't be overbooked, even when two people book at the same moment.

### Analytics and privacy

Analytics are first-party (no Google Analytics). No IP addresses are stored. Visitors whose browser sends Do Not Track or Global Privacy Control are not counted, and bots are filtered out. A random visitor ID cookie is used to count unique visitors.

---

## Local development (without Docker)

Requires Node.js 22 and PostgreSQL 16.

```bash
npm install
cp .env.example .env.local   # set DATABASE_URL, AUTH_SECRET, ADMIN_EMAIL, ADMIN_PASSWORD
npm run dev
```

### Changing the database schema

Edit `src/lib/db/schema.ts`, then run `npm run db:generate` to create a new SQL migration in `drizzle/`. It is applied automatically on the next start.

## Project structure

```
src/
  app/(site)/        public pages
  app/admin/         admin login and panel
  app/api/           tracking, uploads, CSV export, health check
  app/media/         serves uploaded photos and videos
  components/        UI components (admin/ for the panel)
  lib/db/            schema and database client
  lib/actions/       server actions (bookings, forms, admin)
  lib/bootstrap.ts   migrations, first admin and demo data on start
  lib/site.ts        business details
drizzle/             SQL migrations
public/brand/        logo files (SVG)
public/images/       site photos
seed/images/         starter album photos
```

## Brand

Colours, fonts and logo usage follow the Peak Pals brand guidelines (v2): Peak Blue `#1B4DA0` and Sunrise Orange `#FF6A00` as primaries, with Night Navy `#0E2348` for text, Ember `#C2410C` for small orange text, Trail Blue `#5B8BD9`, Sky `#EAF1FB` and Glow `#FFF1E5` tints, and Slate `#4A5568` for muted text. Orange buttons always use navy text. Fonts are Quicksand (headings), Nunito Sans (body) and Caveat (handwritten accents), all self-hosted.
