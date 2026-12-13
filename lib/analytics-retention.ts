export const ANALYTICS_RETENTION = {
  activeMonths: 6,
  archiveMonths: 6,
  historicalYears: 6,
  historicalGranularity: "MONTHLY",
  automaticDeletionEnabled: false
} as const;

export type AnalyticsRetentionTier =
  | "ACTIVE"
  | "ARCHIVE"
  | "HISTORY"
  | "EXPIRED";

export function analyticsRetentionTier(
  occurredAt: Date,
  referenceDate: Date = new Date()
): AnalyticsRetentionTier {
  if (
    !Number.isFinite(occurredAt.getTime()) ||
    !Number.isFinite(referenceDate.getTime())
  ) {
    throw new Error("Invalid analytics date");
  }

  const activeCutoff = new Date(referenceDate);
  activeCutoff.setUTCMonth(
    activeCutoff.getUTCMonth() -
    ANALYTICS_RETENTION.activeMonths
  );

  const archiveCutoff = new Date(referenceDate);
  archiveCutoff.setUTCMonth(
    archiveCutoff.getUTCMonth() -
    ANALYTICS_RETENTION.activeMonths -
    ANALYTICS_RETENTION.archiveMonths
  );

  const historyCutoff = new Date(referenceDate);
  historyCutoff.setUTCFullYear(
    historyCutoff.getUTCFullYear() -
    ANALYTICS_RETENTION.historicalYears
  );

  if (occurredAt >= activeCutoff) {
    return "ACTIVE";
  }

  if (occurredAt >= archiveCutoff) {
    return "ARCHIVE";
  }

  if (occurredAt >= historyCutoff) {
    return "HISTORY";
  }

  return "EXPIRED";
}
