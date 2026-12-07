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
docker network create proxy     # once
docker compose up -d --build
```

Open **http://localhost:3000**. The admin panel is at **http://localhost:3000/admin**; sign in with `ADMIN_EMAIL` / `ADMIN_PASSWORD`.

On first start the app automatically:

1. creates the database tables (migrations),
2. creates the first admin account from `ADMIN_EMAIL` / `ADMIN_PASSWORD`,
3. if `SEED_DEMO=true`, adds sample events and a "Trail Moments" album with the starter photos (only when the database is empty).

Generate a strong `AUTH_SECRET` with `openssl rand -base64 48`.

On your own computer, `docker-compose.override.yml` is picked up automatically and builds the image from your
local code. The droplet skips it (see below).

---

## Deploy on a DigitalOcean droplet with Nginx Proxy Manager

This is the production setup, the same way the Istilda site runs. Nginx Proxy Manager handles the domain and
the free HTTPS certificate; the site itself is never exposed to the internet directly:

```
visitors ──https──▶ Nginx Proxy Manager (ports 80, 443)
                          │  "proxy" Docker network
                          ▼
                    peakpals-web:3000 ──private network──▶ peakpals-db (PostgreSQL)
                                                           peakpals-backup (daily backups)
```

The droplet never builds the site. GitHub builds the image on every push (`.github/workflows/docker-image.yml`)
and the droplet downloads it. Running, the whole site uses about 300–500 MB.

Peak Pals can share a droplet with Istilda: different container names, volumes and ports (Peak Pals answers
health checks on `127.0.0.1:3001`, Istilda on `3000`), and both sit behind the same Nginx Proxy Manager.

**1. Droplet, Docker, firewall.** If the droplet is already set up for Istilda (Docker, swap, the `proxy`
network and Nginx Proxy Manager), skip to step 3. Otherwise follow steps 1 to 5 of Istilda's README, or run
`setup-vps.sh`, then `docker network create proxy`. For the firewall, `sudo bash scripts/firewall.sh` allows
only SSH, 80 and 443 and makes Docker obey the same rules (it's the same script as Istilda's).

**2. Point your domain at it.** At your domain registrar, add `A` records for `@` and `www` with the
droplet's IP address.

**3. Get the code and create the settings file.** The droplet fetches the code with a read-only **deploy
key**, so updates never need a password. Make one on the droplet:

```bash
ssh-keygen -t ed25519 -C "peakpals droplet" -f ~/.ssh/peakpals_deploy -N ""
printf 'Host github-peakpals\n  HostName github.com\n  User git\n  IdentityFile ~/.ssh/peakpals_deploy\n  IdentitiesOnly yes\n' >> ~/.ssh/config
cat ~/.ssh/peakpals_deploy.pub     # copy this line
```

On GitHub: the repository → **Settings → Deploy keys → Add deploy key**, paste the line, leave **Allow write
access** off. (Each repository needs its own key: GitHub won't accept Istilda's deploy key a second time.)
Then:

```bash
cd ~
git clone git@github-peakpals:lewiss-n/peakpals.git
cd peakpals
sh scripts/setup-env.sh
```

`setup-env.sh` asks for the domain, admin email, contact details and M-Pesa Paybill, creates `.env` with
strong random passwords, and shows the admin password once. Save it in your password manager.

**4. Start the site.** First check that GitHub has built the image: on the repository's **Actions** tab, the
latest "Build Docker image" run should have a green tick (about 5 minutes after a push).

The repository is private, so the image is too. If the droplet is already logged in to `ghcr.io` for Istilda,
that login works here as well. Otherwise create a token at GitHub › Settings › Developer settings › Personal
access tokens › **Tokens (classic)** with only **`read:packages`**, then:

```bash
docker login ghcr.io -u lewiss-n
```

and paste the token as the password. Then start the site:

```bash
sh scripts/deploy.sh
```

It downloads the image, starts everything and waits until the site reports healthy
(`curl http://127.0.0.1:3001/api/health` should answer `{"ok":true}`).

**5. Add the proxy host in Nginx Proxy Manager.** Go to **Hosts › Proxy Hosts › Add Proxy Host**:

| Field | Value |
| --- | --- |
| Domain Names | `peakpals.co.ke` and `www.peakpals.co.ke` |
| Scheme | `http` |
| Forward Hostname / IP | `peakpals-web` |
| Forward Port | `3000` |
| Block Common Exploits | on |
| Websockets Support | on |

On the **SSL** tab choose **Request a new SSL Certificate**, turn on **Force SSL**, **HTTP/2 Support** and
**HSTS Enabled**, agree to the terms and save. On the **Advanced** tab add `client_max_body_size 250m;` so
video uploads aren't cut off.

Open `https://peakpals.co.ke` and `https://peakpals.co.ke/admin`. Check the log for anything still on a
placeholder value: `docker compose logs web | grep launch-check`.

**6. Automatic updates (recommended).** Make the droplet update itself after every push, once:

```bash
sudo sh scripts/install-auto-deploy.sh
```

Every 2 minutes the droplet checks GitHub. When there's a new commit and GitHub has finished building its
image, it runs `deploy.sh` by itself, so a push goes live about 5–7 minutes later with nothing to do on the
server. The droplet only reaches out to GitHub; GitHub gets no access to the droplet. Watch it with
`journalctl -u peakpals-auto-deploy -f`; turn it off with `sudo sh scripts/install-auto-deploy.sh --remove`.

**Updating by hand:** `cd ~/peakpals && sh scripts/deploy.sh`. It pulls the latest code, downloads the image
GitHub built for it (waiting if GitHub is still building), restarts the site, waits until it reports healthy,
and cleans up old images. Your database, uploads and backups are kept.

**Changing a setting** in `.env`: `cd ~/peakpals && docker compose up -d`.

**Going back to an older version:** set `WEB_IMAGE=ghcr.io/lewiss-n/peakpals:<full commit sha>` in `.env`
and run `docker compose up -d`. Remove the line to follow the latest again. (Automatic updates keep checking
GitHub's newest commit, so turn them off while a version is pinned.)

### Backups

The `peakpals-backup` container writes to `~/peakpals/backups` every night at `BACKUP_TIME` (default 02:30),
and once on start-up if today's backup hasn't run:

- `backups/db/peakpals-<date>.dump`: the database, kept `DB_KEEP_DAYS` (default 14)
- `backups/uploads/uploads-<date>.tar.gz`: all photos and videos, kept `UPLOADS_KEEP_DAYS` (default 3)

Check it's working: `docker compose logs backup`.

**Keep a copy off the server.** If the droplet is lost, so is `./backups`. Turn on DigitalOcean's droplet
backups, and/or copy the folder to your computer regularly:

```bash
scp -r hiker@YOUR_DROPLET_IP:~/peakpals/backups ./peakpals-backups
```

**Restore** (replaces the current data):

```bash
cd ~/peakpals
# database
docker compose exec -T db pg_restore -U peakpals -d peakpals --clean --if-exists --no-owner < backups/db/peakpals-YYYY-MM-DD_HHMM.dump
# uploads (the volume is named peakpals_uploads)
docker run --rm -v peakpals_uploads:/restore -v "$PWD/backups:/backups:ro" alpine \
  tar -xzf /backups/uploads/uploads-YYYY-MM-DD_HHMM.tar.gz -C /restore
docker compose restart web
```

### If something's wrong

| You see | Fix |
| --- | --- |
| `network proxy declared as external, but could not be found` | Run `docker network create proxy` once, then start again. |
| 502 Bad Gateway from Nginx Proxy Manager | Nginx Proxy Manager isn't on the `proxy` network, or the site isn't running: check `docker compose ps` and `docker compose logs web`. |
| `port is already allocated` on 3001 | Another site uses it. Set a free `WEB_PORT` in `.env` (e.g. 3002) and run `sh scripts/deploy.sh`. |
| The droplet freezes during an update | It's building instead of downloading. Make sure `.env` has `COMPOSE_FILE=docker-compose.yml` (`deploy.sh` adds it) and use `sh scripts/deploy.sh`, not `docker compose up --build`. |
| `deploy.sh` says access denied | The image is private: run `docker login ghcr.io -u lewiss-n` with a `read:packages` token (step 4). |
| `deploy.sh` keeps waiting for GitHub | The build on GitHub failed or hasn't started. Open the **Actions** tab on GitHub to see why. |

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
