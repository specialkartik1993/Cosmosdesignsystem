/**
 * Pure input-validation helpers for the edge function.
 * No Deno or network APIs here so they can be unit-tested with Vitest.
 */

export const MAX_BODY_BYTES = 4096;
export const MAX_COMMENT_LENGTH = 500;

/** Collapse a raw URL path to its canonical form: no query, hash or trailing slash. */
export function normalizePath(raw: unknown): string | null {
  if (typeof raw !== "string" || raw.length === 0 || raw.length > 200) return null;
  let path = raw.split("#")[0].split("?")[0];
  if (!path.startsWith("/")) return null;
  if (path.length > 1) path = path.replace(/\/+$/, "");
  return path || "/";
}

/** Returns the canonical path only if it is one of the tracked routes. */
export function validatePagePath(raw: unknown, knownPaths: ReadonlySet<string>): string | null {
  const path = normalizePath(raw);
  return path !== null && knownPaths.has(path) ? path : null;
}

/** Returns the slug only if it belongs to a known component page. */
export function validateComponentSlug(raw: unknown, knownSlugs: ReadonlySet<string>): string | null {
  if (typeof raw !== "string" || raw.length > 64) return null;
  return knownSlugs.has(raw) ? raw : null;
}

export interface FeedbackInput {
  component: string;
  rating: "up" | "down";
  comment?: string;
}

export type FeedbackResult = { ok: true; value: FeedbackInput } | { ok: false; error: string };

export function parseFeedback(body: unknown, knownSlugs: ReadonlySet<string>): FeedbackResult {
  if (body === null || typeof body !== "object") return { ok: false, error: "Invalid request body" };
  const { component, rating, comment } = body as Record<string, unknown>;
  const slug = validateComponentSlug(component, knownSlugs);
  if (!slug) return { ok: false, error: "Unknown component" };
  if (rating !== "up" && rating !== "down") return { ok: false, error: "Rating must be 'up' or 'down'" };
  let cleanComment: string | undefined;
  if (comment !== undefined && comment !== null) {
    if (typeof comment !== "string") return { ok: false, error: "Comment must be a string" };
    const trimmed = comment.trim();
    if (trimmed.length > MAX_COMMENT_LENGTH) {
      return { ok: false, error: `Comment must be ${MAX_COMMENT_LENGTH} characters or fewer` };
    }
    if (trimmed) cleanComment = trimmed;
  }
  return { ok: true, value: { component: slug, rating, comment: cleanComment } };
}

/** Parse an integer query parameter and clamp it to [min, max]; falls back on bad input. */
export function clampInt(raw: string | undefined, fallback: number, min: number, max: number): number {
  const n = Number.parseInt(raw ?? "", 10);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

/**
 * Fixed-window rate limiter held in memory. Each edge isolate keeps its own
 * counts, so this is a best-effort brake on bursts, not a global quota.
 */
export function createRateLimiter(limit: number, windowMs: number, maxKeys = 5000) {
  const hits = new Map<string, { count: number; resetAt: number }>();
  return function allow(key: string, now = Date.now()): boolean {
    const entry = hits.get(key);
    if (!entry || entry.resetAt <= now) {
      if (hits.size >= maxKeys) {
        for (const [k, v] of hits) if (v.resetAt <= now) hits.delete(k);
        if (hits.size >= maxKeys) hits.clear();
      }
      hits.set(key, { count: 1, resetAt: now + windowMs });
      return true;
    }
    entry.count += 1;
    return entry.count <= limit;
  };
}

/**
 * Line rows returned by a `key IN (...)` query up with the keys that were asked for.
 * The database returns only the rows that exist, in no guaranteed order, so
 * missing keys become `undefined` and results line up index by index.
 */
export function alignRows<T = unknown>(keys: readonly string[], rows: ReadonlyArray<{ key: string; value: T }>): Array<T | undefined> {
  const byKey = new Map<string, T>();
  for (const row of rows) byKey.set(row.key, row.value);
  return keys.map((k) => byKey.get(k));
}
