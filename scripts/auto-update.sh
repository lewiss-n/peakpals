#!/usr/bin/env bash
# Checks GitHub Container Registry for a newer website image and switches to it.
# Run by cron every 5 minutes (install with scripts/install-auto-update.sh), or by hand.
#
# - Does nothing if the image hasn't changed.
# - After switching, waits for the site to report healthy. If it doesn't, it rolls back to the
#   previous image automatically.
# - To freeze a version, set WEB_IMAGE in .env to a specific tag (e.g. ...:sha-1a2b3c4).
#   Automatic updates only follow ":latest".
#
# Log: ~/apps/peak-pals/auto-update.log
set -uo pipefail

APP_DIR="$(cd "$(dirname "$0")/.." && pwd)"
cd "$APP_DIR" || exit 1
LOG="$APP_DIR/auto-update.log"
COMPOSE=(docker compose -f docker-compose.prod.yml)
DEFAULT_IMAGE="ghcr.io/lewiss-n/peakpals:latest"
CONTAINER="peakpals-web"

# keep the log small
if [[ -f "$LOG" ]] && (( $(stat -c %s "$LOG") > 1048576 )); then tail -n 2000 "$LOG" > "$LOG.tmp" && mv "$LOG.tmp" "$LOG"; fi
log() { echo "$(date '+%F %T') $*" | tee -a "$LOG"; }

# only one run at a time
exec 9>"/tmp/peakpals-auto-update.lock"
flock -n 9 || exit 0

[[ -f .env ]] || { log "ERROR: no .env in $APP_DIR"; exit 1; }
IMAGE="$(grep -E '^WEB_IMAGE=' .env | tail -1 | cut -d= -f2- | tr -d '"'"'"' ')"
IMAGE="${IMAGE:-$DEFAULT_IMAGE}"
if [[ "$IMAGE" != *:latest ]]; then
  [[ -t 1 ]] && log "WEB_IMAGE is pinned to $IMAGE; automatic updates are paused."
  exit 0
fi

image_id() { docker image inspect -f '{{.Id}}' "$1" 2>/dev/null || true; }
revision() { docker image inspect -f '{{index .Config.Labels "org.opencontainers.image.revision"}}' "$1" 2>/dev/null | cut -c1-7; }

before="$(image_id "$IMAGE")"
if ! out="$(docker pull -q "$IMAGE" 2>&1)"; then
  log "ERROR: could not pull $IMAGE: $out"
  log "       (private image? run: docker login ghcr.io -u <github-user>  with a token that has read:packages)"
  exit 1
fi
after="$(image_id "$IMAGE")"

running="$(docker inspect -f '{{.Image}}' "$CONTAINER" 2>/dev/null || true)"
if [[ "$after" == "$before" && "$running" == "$after" ]]; then
  exit 0   # nothing new, and the live container already runs it
fi
BAD_FILE="$APP_DIR/.auto-update-failed"
if [[ "$after" == "$(cat "$BAD_FILE" 2>/dev/null)" ]]; then
  # this exact version already failed once; don't retry it (push a fix to build a new one)
  [[ -n "$running" ]] && docker tag "$running" "$IMAGE" 2>/dev/null
  exit 0
fi

log "New version $(revision "$IMAGE") found, switching over"
# keep the image that's live now so we can roll back
if [[ -n "$running" && "$running" != "$after" ]]; then
  docker tag "$running" "${IMAGE%:latest}:previous"
fi

docker network inspect proxy >/dev/null 2>&1 || docker network create proxy >/dev/null
if ! "${COMPOSE[@]}" up -d --remove-orphans >>"$LOG" 2>&1; then
  log "ERROR: docker compose up failed (see above)"; exit 1
fi

wait_healthy() {
  for _ in $(seq 1 36); do   # up to 3 minutes
    case "$(docker inspect -f '{{.State.Health.Status}}' "$CONTAINER" 2>/dev/null)" in
      healthy) return 0 ;;
      unhealthy) return 1 ;;
    esac
    sleep 5
  done
  return 1
}

if wait_healthy; then
  rm -f "$BAD_FILE"
  log "Live: $(revision "$IMAGE")"
  docker image prune -f >/dev/null 2>&1 || true
  exit 0
fi

log "ERROR: new version $(revision "$IMAGE") did not become healthy. It will be skipped until a newer one is built. Last log lines:"
echo "$after" > "$BAD_FILE"
docker logs --tail 40 "$CONTAINER" >>"$LOG" 2>&1 || true
if [[ -n "$(image_id "${IMAGE%:latest}:previous")" ]]; then
  log "Rolling back to the previous version"
  docker tag "${IMAGE%:latest}:previous" "$IMAGE"
  "${COMPOSE[@]}" up -d >>"$LOG" 2>&1 || true
  if wait_healthy; then log "Rolled back: $(revision "$IMAGE") is live again"; else log "ERROR: rollback also unhealthy, check: docker logs $CONTAINER"; fi
fi
exit 1
