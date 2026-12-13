"use client";

import { useEffect } from "react";
import { usePublicLanguage } from "../app/components/PublicLanguageProvider";
import { supabase } from "../lib/supabase";
// WAT_ANALYTICS_OWNER_EXCLUSION_V2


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
    const key = `wat-analytics:${eventType}:${stockNo ?? ""}:${lang}`;

    // Reduce duplicate events during navigation and development.
    // This is not a unique-visitor identifier.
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

      sessionStorage.setItem(key, String(Date.now()));
    } catch {
      // Tracking remains optional.
    }

    const controller = new AbortController();

    async function recordPublicVisit() {
      // Include the authenticated session when available.
      // The server independently checks whether it belongs to an owner.
      const { data } = await supabase.auth.getSession();
      const token = data.session?.access_token;

      await fetch("/api/public-analytics", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify({
          event_type: eventType,
          stock_no: stockNo ?? "",
          language: lang
        }),
        signal: controller.signal,
        cache: "no-store"
      });
    }

    void recordPublicVisit().catch(() => {
      // Analytics must not interrupt public browsing.
    });

    /*
    void fetch("/api/public-analytics", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        event_type: eventType,
        stock_no: stockNo ?? "",
        language: lang
      }),
      signal: controller.signal,
      cache: "no-store"
    }).catch(() => {
      // Analytics must never interrupt the customer journey.
    });

    */
    return () => controller.abort();
  }, [eventType, stockNo, lang]);

  return null;
}
