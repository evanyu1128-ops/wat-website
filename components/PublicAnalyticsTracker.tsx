"use client";

import { useEffect } from "react";
import { usePublicLanguage } from "../app/components/PublicLanguageProvider";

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

    return () => controller.abort();
  }, [eventType, stockNo, lang]);

  return null;
}
