"use client";

import { useEffect } from "react";
import { usePublicLanguage } from "../app/components/PublicLanguageProvider";
import { supabase } from "../lib/supabase";

type EventType =
  | "HOME_VIEW"
  | "INVENTORY_VIEW"
  | "VEHICLE_VIEW";

export default function PublicAnalyticsTracker({
  eventType,
  stockNo
}: {
  eventType: EventType;
  stockNo?: string;
}) {
  const { lang } = usePublicLanguage();

  useEffect(() => {
    let cancelled = false;

    const controller = new AbortController();

    async function record() {
      const { data } = await supabase.auth.getSession();

      if (cancelled) return;

      const token = data.session?.access_token;

      const key =
        `wat-analytics:${eventType}:${stockNo ?? ""}:${lang}`;

      try {
        const previous = Number(
          sessionStorage.getItem(key) ?? "0"
        );

        if (
          Number.isFinite(previous) &&
          Date.now() - previous < 60000
        ) {
          return;
        }
      } catch {
        // Continue without session deduplication.
      }

      const response = await fetch("/api/public-analytics", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token
            ? { Authorization: `Bearer ${token}` }
            : {})
        },
        body: JSON.stringify({
          event_type: eventType,
          stock_no: stockNo ?? "",
          language: lang
        }),
        signal: controller.signal,
        cache: "no-store"
      });

      if (response.ok && !cancelled) {
        try {
          sessionStorage.setItem(key, String(Date.now()));
        } catch {
          // Storage is optional.
        }
      }
    }

    void record().catch(() => {
      // Analytics must never interrupt public browsing.
    });

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [eventType, stockNo, lang]);

  return null;
}
