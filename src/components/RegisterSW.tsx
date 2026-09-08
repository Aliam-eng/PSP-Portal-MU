"use client";

import { useEffect } from "react";

// We no longer register a caching service worker — it caused stale-asset bugs
// (and offline-caching authenticated financial pages is undesirable). This
// component now just ensures any previously-registered worker + its caches are
// removed, so existing browsers self-heal on next load.
export function RegisterSW() {
  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;
    navigator.serviceWorker
      .getRegistrations()
      .then((regs) => regs.forEach((r) => r.unregister()))
      .catch(() => {});
    if (typeof caches !== "undefined") {
      caches.keys().then((keys) => keys.forEach((k) => caches.delete(k))).catch(() => {});
    }
  }, []);
  return null;
}
