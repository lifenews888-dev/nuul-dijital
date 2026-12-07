"use client";

import { useEffect } from "react";

/** Tells the server the buyer opened the quotation (once per browser session). */
export function QuoteViewBeacon({ token }: { token: string }) {
  useEffect(() => {
    const key = `qv:${token}`;
    try {
      if (sessionStorage.getItem(key)) return;
      sessionStorage.setItem(key, "1");
    } catch {
      /* storage blocked: still count */
    }
    fetch("/api/software/quote-view", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token }),
      keepalive: true,
    }).catch(() => undefined);
  }, [token]);
  return null;
}
