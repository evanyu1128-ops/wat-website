export type SchedulerHealth =
  | "HEALTHY"
  | "AWAITING_FIRST_RUN"
  | "RUNNING"
  | "FAILED"
  | "DISABLED"
  | "MISSED_OR_UNVERIFIED";

export type AlertSeverity =
  | "INFO"
  | "WARNING"
  | "CRITICAL";

export type SchedulerAlert = {
  severity: AlertSeverity;
  code: string;
  title: string;
  message: string;
  attention_required: boolean;
};

export function classifySchedulerHealth(
  status: string,
  active: boolean
): SchedulerAlert {
  if (!active || status === "DISABLED") {
    return {
      severity: "CRITICAL",
      code: "SCHEDULER_DISABLED",
      title: "Analytics Scheduler Disabled",
      message: "The monthly analytics job is not active.",
      attention_required: true
    };
  }

  switch (status) {
    case "HEALTHY":
      return {
        severity: "INFO",
        code: "SCHEDULER_HEALTHY",
        title: "Scheduler Healthy",
        message: "The latest scheduled execution is verified.",
        attention_required: false
      };

    case "AWAITING_FIRST_RUN":
      return {
        severity: "INFO",
        code: "AWAITING_FIRST_RUN",
        title: "Awaiting First Scheduled Execution",
        message:
          "The scheduler is enabled but has not reached its first execution.",
        attention_required: false
      };

    case "RUNNING":
      return {
        severity: "INFO",
        code: "SCHEDULER_RUNNING",
        title: "Aggregation Running",
        message: "The scheduled analytics job is executing.",
        attention_required: false
      };

    case "FAILED":
      return {
        severity: "CRITICAL",
        code: "SCHEDULER_FAILED",
        title: "Analytics Rotation Failed",
        message:
          "The latest scheduled execution failed. Review Supabase Cron logs.",
        attention_required: true
      };

    case "MISSED_OR_UNVERIFIED":
      return {
        severity: "WARNING",
        code: "SCHEDULER_MISSED",
        title: "Scheduled Execution Not Verified",
        message:
          "The expected monthly execution has not been verified.",
        attention_required: true
      };

    default:
      return {
        severity: "WARNING",
        code: "SCHEDULER_UNKNOWN",
        title: "Unknown Scheduler Status",
        message: "Scheduler status requires investigation.",
        attention_required: true
      };
  }
}
