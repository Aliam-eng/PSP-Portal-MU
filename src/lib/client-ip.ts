// Resolve the real client IP from proxy headers.
//
// The app is never exposed directly — it only receives traffic through Caddy
// (docker-compose.prod.yml) or an operator's own reverse proxy
// (docker-compose.proxied.yml). We therefore trust ONLY headers that the edge
// proxy sets, and must not trust a value the client could have spoofed.
//
//  - Caddy is configured (deploy/Caddyfile) to set `X-Real-IP` to the true
//    socket peer via {remote_host}, overwriting anything the client sent. That
//    is the value we prefer.
//  - As a fallback (e.g. a custom proxy that only sets X-Forwarded-For), we take
//    the RIGHT-MOST entry of X-Forwarded-For: that is the hop the nearest
//    trusted proxy observed. A client can prepend fake entries on the left, but
//    cannot control the entry the proxy itself appends.
export function clientIp(h: Headers): string {
  const real = h.get("x-real-ip");
  if (real && real.trim()) return real.trim();

  const xff = h.get("x-forwarded-for");
  if (xff) {
    const parts = xff.split(",").map((s) => s.trim()).filter(Boolean);
    if (parts.length) return parts[parts.length - 1];
  }
  return "unknown";
}
