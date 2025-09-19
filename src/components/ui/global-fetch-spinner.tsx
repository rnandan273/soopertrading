"use client";

import React from "react";

function isApiRequest(input: RequestInfo | URL) {
  try {
    if (typeof window === "undefined") return false;
    if (typeof input === "string") {
      if (input.startsWith("/api")) return true;
      const u = new URL(input, window.location.origin);
      return u.pathname.startsWith("/api/") || u.pathname === "/api";
    }
    if (input instanceof URL) {
      return input.pathname.startsWith("/api/") || input.pathname === "/api";
    }
    // Request object
    const req = input as Request;
    const u = new URL(req.url, window.location.origin);
    return u.pathname.startsWith("/api/") || u.pathname === "/api";
  } catch (_) {
    return false;
  }
}

export const GlobalFetchSpinner: React.FC = () => {
  const [active, setActive] = React.useState(0);
  const activeRef = React.useRef(0);
  const tick = React.useCallback((delta: number) => {
    activeRef.current = Math.max(0, activeRef.current + delta);
    // batch to next frame for smoother updates
    requestAnimationFrame(() => setActive(activeRef.current));
  }, []);

  React.useEffect(() => {
    if (typeof window === "undefined") return;
    const originalFetch = window.fetch;

    window.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
      const shouldTrack = isApiRequest(input);
      if (shouldTrack) tick(1);
      try {
        const res = await originalFetch(input as any, init as any);
        return res;
      } catch (err) {
        // still rethrow after accounting for spinner
        throw err;
      } finally {
        if (shouldTrack) tick(-1);
      }
    };

    return () => {
      window.fetch = originalFetch;
    };
  }, [tick]);

  if (active <= 0) return null;

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-background/60 backdrop-blur-sm">
      <div className="flex items-center gap-3 rounded-md border bg-card px-4 py-3 shadow-sm">
        <span className="h-5 w-5 animate-spin rounded-full border-2 border-muted-foreground/30 border-t-primary" />
        <span className="text-sm">Loading…</span>
      </div>
    </div>
  );
};

export default GlobalFetchSpinner;