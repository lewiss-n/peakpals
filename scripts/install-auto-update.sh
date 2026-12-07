#!/usr/bin/env bash
# Adds a cron job that runs scripts/auto-update.sh every 5 minutes (as the current user).
# Safe to run again. Remove with: crontab -l | grep -v peakpals-auto-update | crontab -
set -euo pipefail
APP_DIR="$(cd "$(dirname "$0")/.." && pwd)"
chmod +x "$APP_DIR/scripts/auto-update.sh"
command -v flock >/dev/null || { echo "flock is missing: sudo apt-get install -y util-linux"; exit 1; }
docker info >/dev/null 2>&1 || { echo "This user can't run docker. Add it to the docker group and log in again."; exit 1; }
LINE="*/5 * * * * $APP_DIR/scripts/auto-update.sh >/dev/null 2>&1 # peakpals-auto-update"
( crontab -l 2>/dev/null | grep -v 'peakpals-auto-update' || true; echo "$LINE" ) | crontab -
echo "Installed. Checks for a new image every 5 minutes."
echo "Log:            $APP_DIR/auto-update.log"
echo "Check now:      $APP_DIR/scripts/auto-update.sh"
