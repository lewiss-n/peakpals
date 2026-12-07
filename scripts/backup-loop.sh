#!/bin/sh
# Runs inside the "backup" container (docker-compose.prod.yml).
# Once a day at BACKUP_TIME it writes:
#   $BACKUP_DIR/db/peakpals-YYYY-MM-DD_HHMM.dump        (pg_dump custom format, compressed)
#   $BACKUP_DIR/uploads/uploads-YYYY-MM-DD_HHMM.tar.gz  (all uploaded photos and videos)
# and deletes dumps older than DB_KEEP_DAYS and archives older than UPLOADS_KEEP_DAYS.
# A backup also runs right after start-up if none succeeded today.
# Each step is checked: a failed run leaves no half-written files and is retried an hour later.
set -u

BACKUP_DIR="${BACKUP_DIR:-/backups}"
UPLOADS_DIR="${UPLOADS_DIR:-/uploads}"
AT="${BACKUP_TIME:-02:30}"
DB_KEEP="${DB_KEEP_DAYS:-14}"
UP_KEEP="${UPLOADS_KEEP_DAYS:-3}"
STAMP_FILE="$BACKUP_DIR/.last-success"
mkdir -p "$BACKUP_DIR/db" "$BACKUP_DIR/uploads"

log() { echo "[backup] $(date -Iseconds) $*"; }

backup() {
  ts="$(date +%Y-%m-%d_%H%M)"
  db="$BACKUP_DIR/db/peakpals-$ts.dump"
  up="$BACKUP_DIR/uploads/uploads-$ts.tar.gz"
  log "starting"
  if ! pg_dump --format=custom --no-owner --file="$db.part"; then
    rm -f "$db.part"; log "FAILED: database dump"; return 1
  fi
  if ! pg_restore --list "$db.part" >/dev/null 2>&1; then
    rm -f "$db.part"; log "FAILED: database dump is not readable"; return 1
  fi
  mv "$db.part" "$db"
  if ! tar -czf "$up.part" -C "$UPLOADS_DIR" .; then
    rm -f "$up.part"; log "FAILED: uploads archive (database dump was kept)"; return 1
  fi
  mv "$up.part" "$up"
  find "$BACKUP_DIR/db" -name 'peakpals-*.dump' -mtime +"$DB_KEEP" -delete
  find "$BACKUP_DIR/uploads" -name 'uploads-*.tar.gz' -mtime +"$UP_KEEP" -delete
  date +%F > "$STAMP_FILE"
  log "done: $(basename "$db") ($(du -h "$db" | cut -f1)), $(basename "$up") ($(du -h "$up" | cut -f1))"
}

done_today() { [ "$(cat "$STAMP_FILE" 2>/dev/null)" = "$(date +%F)" ]; }

next_try=0
[ "${BACKUP_ONCE:-}" = "1" ] && { backup; exit $?; }
done_today || backup || next_try=$(( $(date +%s) + 3600 ))

while true; do
  now=$(date +%s)
  if ! done_today; then
    if [ "$(date +%H:%M)" = "$AT" ] || { [ "$next_try" -gt 0 ] && [ "$now" -ge "$next_try" ]; }; then
      if backup; then next_try=0; else next_try=$(( now + 3600 )); fi
    fi
  fi
  sleep 30
done
