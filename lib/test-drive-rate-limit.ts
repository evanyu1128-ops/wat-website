import { createHash } from "node:crypto";

const WINDOW_MS = 15 * 60 * 1000;
const MAX_REQUESTS = 5;
const MAX_ENTRIES = 10000;

type Entry = {
  count: number;
  expires: number;
};

const attempts = new Map<string, Entry>();

export function checkTestDriveRateLimit(
  identifier: string
): {
  allowed: boolean;
  retryAfter: number;
} {
  const now = Date.now();

  const key = createHash("sha256")
    .update(identifier)
    .digest("hex");

  const existing = attempts.get(key);

  if (existing && existing.expires > now) {
    if (existing.count >= MAX_REQUESTS) {
      return {
        allowed: false,
        retryAfter: Math.max(
          1,
          Math.ceil((existing.expires - now) / 1000)
        )
      };
    }

    existing.count += 1;

    return {
      allowed: true,
      retryAfter: 0
    };
  }

  if (attempts.size >= MAX_ENTRIES) {
    for (const [entryKey, entry] of attempts) {
      if (entry.expires <= now) {
        attempts.delete(entryKey);
      }
    }

    if (attempts.size >= MAX_ENTRIES) {
      return {
        allowed: false,
        retryAfter: Math.ceil(WINDOW_MS / 1000)
      };
    }
  }

  attempts.set(key, {
    count: 1,
    expires: now + WINDOW_MS
  });

  return {
    allowed: true,
    retryAfter: 0
  };
}
