#!/usr/bin/env bash
# Pull the latest code and redeploy in one step.
#
#   ./redeploy.sh                                             # pull + deploy deposit.givtrade.com (Caddy)
#   ./redeploy.sh deposit.givtrade.com admin@givtrade.com     # same, with an explicit ACME email
#   ./redeploy.sh deposit.givtrade.com --behind-proxy --port=8090
#
# With no email given, the ACME_EMAIL already in .env is reused (deploy.sh alone
# would reset it to admin@<domain>).
set -euo pipefail
cd "$(dirname "$0")"

DOMAIN="${1:-deposit.givtrade.com}"
[ $# -gt 0 ] && shift

COMPOSE="docker-compose.prod.yml"
HAS_EMAIL=0
for a in "$@"; do
  case "$a" in
    --behind-proxy|--proxied) COMPOSE="docker-compose.proxied.yml" ;;
    --*) ;;
    *) HAS_EMAIL=1 ;;
  esac
done
if [ "$HAS_EMAIL" = "0" ] && [ -f .env ]; then
  SAVED_EMAIL="$({ grep -E '^ACME_EMAIL=' .env || true; } | head -1 | cut -d= -f2-)"
  [ -n "$SAVED_EMAIL" ] && set -- "$SAVED_EMAIL" "$@"
fi

echo "==> Pulling latest from git ..."
git pull --ff-only

echo "==> Deploying $DOMAIN ..."
./deploy.sh "$DOMAIN" "$@"

echo
echo "==> Running containers:"
docker compose -f "$COMPOSE" ps
