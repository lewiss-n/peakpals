#!/bin/sh
# Creates .env on the server with strong random passwords. Run once, from the project folder:
#   sh scripts/setup-env.sh
set -eu
cd "$(dirname "$0")/.."

if [ -f .env ]; then
  echo ".env already exists, so nothing was changed."
  echo "Edit it with:  nano .env"
  exit 1
fi

rand() { head -c 48 /dev/urandom | od -An -tx1 | tr -d ' \n' | cut -c1-"$1"; }
ask() { printf "%s" "$1" >&2; read -r REPLY; printf '%s' "$REPLY"; }

domain=$(ask "Your domain, without https:// (e.g. peakpals.co.ke): ")
admin_email=$(ask "Admin email for signing in to /admin (e.g. admin@peakpals.co.ke): ")
echo "Contact details: press Enter to keep the defaults built into the site." >&2
site_email=$(ask "Contact email [peakpalsadventures@gmail.com]: ")
phone=$(ask "Phone number [0184 168 996]: ")
whatsapp=$(ask "WhatsApp number, international format [254184168996]: ")
paybill=$(ask "M-Pesa Paybill number (leave empty to add later): ")

domain=$(printf '%s' "$domain" | sed -e 's#^https\{0,1\}://##' -e 's#/*$##')
whatsapp=$(printf '%s' "$whatsapp" | tr -cd '0-9')
paybill=$(printf '%s' "$paybill" | tr -cd '0-9')

admin_password=$(rand 20)

umask 077
cat > .env <<ENV
# Created by scripts/setup-env.sh. Keep this file private.

# The site's public address.
SITE_URL=https://$domain

# First admin account for https://$domain/admin (change the password later in Admin > Settings).
ADMIN_EMAIL=$admin_email
ADMIN_PASSWORD=$admin_password
ADMIN_NAME=Peak Pals Admin

# Signs admin logins.
AUTH_SECRET=$(rand 64)

# The site is served over HTTPS by Nginx Proxy Manager.
COOKIE_SECURE=true

# Real site: no demo events or merch.
SEED_DEMO=false

# Database password. Set once; don't change it after the first start.
POSTGRES_PASSWORD=$(rand 48)

# Contact and payment details shown on the site. Leave empty to use the defaults in src/lib/site.ts
# (peakpalsadventures@gmail.com, 0184 168 996, WhatsApp 254184168996 and the social links).
SITE_EMAIL=$site_email
SITE_PHONE=$phone
SITE_WHATSAPP=$whatsapp
MPESA_PAYBILL=$paybill

# Social links for the footer. Leave empty to use the defaults.
INSTAGRAM_URL=
TIKTOK_URL=
FACEBOOK_URL=

# Backups into ./backups: database daily (kept 14 days), uploads daily (kept 3 days).
BACKUP_TIME=02:30
DB_KEEP_DAYS=14
UPLOADS_KEEP_DAYS=3

# Docker network shared with Nginx Proxy Manager.
PROXY_NETWORK=proxy

# Port on 127.0.0.1 for health checks (3000 is used by the Istilda site).
WEB_PORT=3001

# Server mode: use only docker-compose.yml, i.e. download the image GitHub built and never
# build on this server (building needs more memory than a small droplet has).
COMPOSE_FILE=docker-compose.yml
ENV

echo
echo "Created .env"
echo "Your admin login:     $admin_email"
echo "Your admin password:  $admin_password"
echo "Save it in your password manager now. It's also in .env."
[ -n "$paybill" ] || echo "Remember to add MPESA_PAYBILL to .env before launch."
echo
echo "Next: start the site with  sh scripts/deploy.sh"
