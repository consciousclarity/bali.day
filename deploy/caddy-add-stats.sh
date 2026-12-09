#!/bin/sh
# Adds stats.bali.day -> 127.0.0.1:4410 (Umami) to the host Caddy, the same way the other
# sites are added (a file in /etc/caddy/sites, imported from the Caddyfile). Keeps a backup,
# reloads through Caddy's admin API, and restores the backup if Caddy rejects the new config.
# Expects the host's /etc/caddy mounted at /host-caddy and host networking (admin API on :2019).
set -u
C=/host-caddy
SITE="$C/sites/stats.bali.day.caddy"
IMPORT="import /etc/caddy/sites/stats.bali.day.caddy"
STAMP=$(date -u +%Y%m%dT%H%M%SZ)

echo "== existing bali.day blocks"; sed -n '/^cms.bali.day {/,/^}/p;/^bali.day, www.bali.day {/,/^}/p' "$C/Caddyfile"

cp "$C/Caddyfile" "$C/Caddyfile.bak-$STAMP-pre-stats" || exit 1
echo "backup: Caddyfile.bak-$STAMP-pre-stats"

cat > "$SITE" <<'SITE'
# Umami analytics for bali.day (Docker project bali-day-stats, port 4410)
stats.bali.day {
	encode zstd gzip
	reverse_proxy 127.0.0.1:4410
}
SITE

grep -qF "$IMPORT" "$C/Caddyfile" || printf '\n%s\n' "$IMPORT" >> "$C/Caddyfile"

if wget -q -O /tmp/load.out --header 'Content-Type: text/caddyfile' --post-file "$C/Caddyfile" http://127.0.0.1:2019/load; then
  echo "reload: ok"
else
  echo "reload: rejected, restoring backup"; cat /tmp/load.out 2>/dev/null
  cp "$C/Caddyfile.bak-$STAMP-pre-stats" "$C/Caddyfile"; rm -f "$SITE"
  exit 1
fi
sleep 20
echo "== check"; wget -q -S -O /dev/null https://stats.bali.day/ 2>&1 | head -1
