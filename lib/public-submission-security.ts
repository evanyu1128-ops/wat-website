import { createClient } from "@supabase/supabase-js";
import { checkTestDriveRateLimit } from "./test-drive-rate-limit";

export function publicSubmissionClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const secret = process.env.SUPABASE_SECRET_KEY;

  if (!url || !secret?.startsWith("sb_secret_")) {
    throw new Error("Public submission service unavailable.");
  }

  return createClient(url, secret, {
    auth: {
      persistSession: false,
      autoRefreshToken: false
    }
  });
}

export async function readPublicSubmission(
  request: Request
): Promise<Record<string, unknown>> {
  const contentLength = Number(
    request.headers.get("content-length") ?? 0
  );

  if (
    !Number.isFinite(contentLength) ||
    contentLength > 8192
  ) {
    throw new Error("REQUEST_TOO_LARGE");
  }

  const raw = await request.text();

  if (Buffer.byteLength(raw, "utf8") > 8192) {
    throw new Error("REQUEST_TOO_LARGE");
  }

  let body: unknown;

  try {
    body = JSON.parse(raw);
  } catch {
    throw new Error("INVALID_JSON");
  }

  if (
    !body ||
    typeof body !== "object" ||
    Array.isArray(body)
  ) {
    throw new Error("INVALID_BODY");
  }

  const data = body as Record<string, unknown>;

  if (
    typeof data.website === "string" &&
    data.website.trim().length > 0
  ) {
    throw new Error("SPAM_DETECTED");
  }

  return data;
}

export function checkPublicSubmissionLimit(
  request: Request,
  category: string
) {
  // Development-level per-process protection.
  // Trusted proxy configuration is required in production.
  const ip =
    request.headers.get("x-real-ip") ||
    request.headers.get("x-forwarded-for")?.split(",")[0] ||
    "unknown";

  return checkTestDriveRateLimit(
    `${category}:${ip.trim()}`
  );
}

export function text(
  value: unknown,
  maxLength: number
): string {
  if (typeof value !== "string") return "";

  return value.trim().slice(0, maxLength + 1);
}

export function validPhone(value: string): boolean {
  return /^\+?[0-9\s-]{8,20}$/.test(value);
}
