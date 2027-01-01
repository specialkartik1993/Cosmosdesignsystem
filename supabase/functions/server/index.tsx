import { Hono } from "npm:hono";
import { cors } from "npm:hono/cors";
import { logger } from "npm:hono/logger";
import * as kv from "./kv_store.tsx";
import { mgetAligned } from "./kv_aligned.ts";
import {
  MAX_BODY_BYTES,
  clampInt,
  createRateLimiter,
  parseFeedback,
  validatePagePath,
} from "./validation.ts";

const app = new Hono();

app.use("*", logger(console.log));

app.use(
  "/*",
  cors({
    origin: "*",
    allowHeaders: ["Content-Type", "Authorization"],
    allowMethods: ["GET", "POST", "OPTIONS"],
    exposeHeaders: ["Content-Length"],
    maxAge: 600,
  }),
);

/* ================================================================ */
/*  KNOWN PATHS — canonical list of all tracked routes               */
/* ================================================================ */
const ALL_PATHS = [
  "/", "/installation", "/brand", "/changelog",
  "/foundations/colors", "/foundations/typography", "/foundations/spacing",
  "/foundations/shadows", "/foundations/icons",
  "/tokens", "/theming", "/figma", "/figma/plugin-guide", "/api", "/ai-agents", "/ai/a2ui",
  "/components/button", "/components/input", "/components/badge",
  "/components/avatar", "/components/toggle", "/components/checkbox",
  "/components/tooltip", "/components/skeleton", "/components/separator",
  "/components/slider", "/components/progress", "/components/tag",
  "/components/card", "/components/alert", "/components/tabs",
  "/components/dropdown", "/components/select", "/components/dialog",
  "/components/popover", "/components/breadcrumb", "/components/pagination",
  "/components/accordion", "/components/error-states", "/components/timeline",
  "/components/status", "/components/search-bar", "/components/notification",
  "/components/table", "/components/navigation", "/components/form",
  "/components/charts", "/components/calendar",
  "/components/drawer", "/components/icon-button", "/components/new",
  "/components/form-inputs", "/components/theme-provider", "/ai/agent",
  "/enterprise/data-grid", "/enterprise/file-upload",
  "/enterprise/rich-text-editor", "/enterprise/date-range-picker",
  "/interactions/interactive-cards", "/interactions/scroll-triggered",
  "/interactions/parallax", "/interactions/reveal-effects",
  "/ai/chat", "/ai/prompt", "/ai/response", "/ai/copilot", "/ai/widgets",
  "/examples/dashboard", "/examples/animations", "/examples/playground",
  "/examples/ai-playground", "/examples/figma-plugin", "/accessibility",
];

/* Helper: human-readable label for a route path */
function pathLabel(path: string): string {
  if (path === "/") return "Overview";
  const segments = path.split("/").filter(Boolean);
  const last = segments[segments.length - 1];
  return last
    .split("-")
    .map((w: string) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

/* Helper: determine category from path */
function pathCategory(path: string): string {
  if (path === "/") return "overview";
  const seg = path.split("/")[1];
  const map: Record<string, string> = {
    foundations: "foundations",
    components: "components",
    enterprise: "enterprise",
    interactions: "interactions",
    ai: "ai",
    examples: "examples",
  };
  return map[seg] || "general";
}

/* Helper: last N days as YYYY-MM-DD strings */
function lastNDays(n: number): string[] {
  const days: string[] = [];
  const now = new Date();
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    days.push(d.toISOString().split("T")[0]);
  }
  return days;
}

/* ================================================================ */
/*  REQUEST SAFETY — known keys, body limits, rate limiting         */
/* ================================================================ */
const KNOWN_PATHS = new Set(ALL_PATHS);
const COMPONENT_PATHS = ALL_PATHS.filter(
  (p) => p.startsWith("/components/") || p.startsWith("/enterprise/") || p.startsWith("/ai/") || p.startsWith("/interactions/"),
);
const KNOWN_SLUGS = new Set(COMPONENT_PATHS.map((p) => p.split("/").pop()!));

/* Writes per client per minute. Best effort: each isolate keeps its own counts. */
const allowWrite = createRateLimiter(30, 60_000);

function clientId(c: { req: { header: (n: string) => string | undefined } }): string {
  const fwd = c.req.header("cf-connecting-ip") || c.req.header("x-forwarded-for") || "";
  return fwd.split(",")[0].trim() || "unknown";
}

/* Read a small JSON body. Returns null when it is too large or not valid JSON. */
async function readJson(c: { req: { header: (n: string) => string | undefined; text: () => Promise<string> } }): Promise<unknown | null> {
  const declared = Number(c.req.header("content-length") || 0);
  if (declared > MAX_BODY_BYTES) return null;
  const text = await c.req.text();
  if (text.length > MAX_BODY_BYTES) return null;
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

/* Log the real error server-side; never echo internals back to the client. */
function fail(c: any, label: string, err: unknown) {
  console.log(`${label}: ${err}`);
  return c.json({ error: label }, 500);
}

/* ================================================================ */
/*  HEALTH                                                          */
/* ================================================================ */
app.get("/make-server-d2841b3b/health", async (c) => {
  const start = Date.now();
  try {
    await kv.get("__health_check__");
    return c.json({
      status: "ok",
      latencyMs: Date.now() - start,
      timestamp: new Date().toISOString(),
      version: "2.0.0",
    });
  } catch (err) {
    console.log(`Health check failed: ${err}`);
    return c.json({ status: "degraded", latencyMs: Date.now() - start }, 500);
  }
});

/* ================================================================ */
/*  FEEDBACK — thumbs up/down on component pages                    */
/* ================================================================ */
app.post("/make-server-d2841b3b/feedback", async (c) => {
  try {
    if (!allowWrite(`fb:${clientId(c)}`)) return c.json({ error: "Too many requests" }, 429);
    const body = await readJson(c);
    const parsed = parseFeedback(body, KNOWN_SLUGS);
    if (!parsed.ok) return c.json({ error: parsed.error }, 400);
    const { component, rating, comment } = parsed.value;

    const entryKey = `feedback:${component}:${Date.now()}-${crypto.randomUUID().slice(0, 8)}`;
    await kv.set(entryKey, { component, rating, comment, timestamp: new Date().toISOString() });

    const statsKey = `feedback-stats:${component}`;
    const existing = (await kv.get(statsKey)) || { up: 0, down: 0 };

    // A comment is sent as a follow-up to a vote that was already counted.
    if (!comment) {
      existing[rating] = (existing[rating] || 0) + 1;
      await kv.set(statsKey, existing);
      const globalKey = "global:feedback-count";
      const globalCount = (await kv.get(globalKey)) || 0;
      await kv.set(globalKey, globalCount + 1);
    }

    return c.json({ success: true, stats: existing });
  } catch (err) {
    return fail(c, "Failed to record feedback", err);
  }
});

app.get("/make-server-d2841b3b/feedback/stats", async (c) => {
  try {
    const component = c.req.query("component");
    if (!component || !KNOWN_SLUGS.has(component)) return c.json({ error: "Unknown component" }, 400);
    const stats = await kv.get(`feedback-stats:${component}`);
    return c.json(stats || { up: 0, down: 0 });
  } catch (err) {
    return fail(c, "Failed to fetch feedback stats", err);
  }
});

/* Feedback leaderboard — top-rated & most-discussed components */
app.get("/make-server-d2841b3b/feedback/leaderboard", async (c) => {
  try {
    const componentPaths = COMPONENT_PATHS;
    const slugs = componentPaths.map((p) => p.split("/").pop()!);
    const keys = slugs.map((s) => `feedback-stats:${s}`);
    const values = await mgetAligned(keys);

    const items = slugs
      .map((slug, i) => {
        const stats = values[i] || { up: 0, down: 0 };
        const total = (stats.up || 0) + (stats.down || 0);
        const satisfaction = total > 0 ? Math.round(((stats.up || 0) / total) * 100) : 0;
        return {
          component: slug,
          label: pathLabel(`/components/${slug}`),
          up: stats.up || 0,
          down: stats.down || 0,
          total,
          satisfaction,
        };
      })
      .filter((item) => item.total > 0)
      .sort((a, b) => b.total - a.total);

    return c.json(items.slice(0, 15));
  } catch (err) {
    return fail(c, "Failed to fetch feedback leaderboard", err);
  }
});

/* ================================================================ */
/*  ANALYTICS — page view tracking                                  */
/* ================================================================ */
app.post("/make-server-d2841b3b/analytics/pageview", async (c) => {
  try {
    if (!allowWrite(`pv:${clientId(c)}`)) return c.json({ error: "Too many requests" }, 429);
    const body = await readJson(c);
    const path = validatePagePath((body as { path?: unknown } | null)?.path, KNOWN_PATHS);
    if (!path) return c.json({ error: "Unknown page path" }, 400);

    // Increment all-time counter
    const countKey = `pageviews:${path}`;
    const current = (await kv.get(countKey)) || 0;
    const newCount = current + 1;
    await kv.set(countKey, newCount);

    // Increment daily counter
    const today = new Date().toISOString().split("T")[0];
    const dailyKey = `daily-views:${today}:${path}`;
    const dailyCount = (await kv.get(dailyKey)) || 0;
    await kv.set(dailyKey, dailyCount + 1);

    // Increment daily total (across all pages)
    const dailyTotalKey = `daily-total:${today}`;
    const dailyTotal = (await kv.get(dailyTotalKey)) || 0;
    await kv.set(dailyTotalKey, dailyTotal + 1);

    // Increment global total
    const globalKey = "global:total-views";
    const globalTotal = (await kv.get(globalKey)) || 0;
    await kv.set(globalKey, globalTotal + 1);

    // Track unique pages visited (set of paths)
    const uniqueKey = "global:unique-pages";
    const uniqueSet: string[] = (await kv.get(uniqueKey)) || [];
    if (!uniqueSet.includes(path)) {
      uniqueSet.push(path);
      await kv.set(uniqueKey, uniqueSet);
    }

    return c.json({ success: true, views: newCount });
  } catch (err) {
    return fail(c, "Failed to track page view", err);
  }
});

/* Popular pages — ranked by all-time views */
app.get("/make-server-d2841b3b/analytics/popular", async (c) => {
  try {
    const limit = clampInt(c.req.query("limit"), 20, 1, 50);
    const keys = ALL_PATHS.map((p) => `pageviews:${p}`);
    const values = await mgetAligned(keys);

    const results = ALL_PATHS.map((path, i) => ({
      path,
      label: pathLabel(path),
      category: pathCategory(path),
      views: values[i] || 0,
    }))
      .filter((r) => r.views > 0)
      .sort((a, b) => b.views - a.views)
      .slice(0, limit);

    return c.json(results);
  } catch (err) {
    return fail(c, "Failed to fetch popular pages", err);
  }
});

/* Daily trend data — last N days of total views */
app.get("/make-server-d2841b3b/analytics/trends", async (c) => {
  try {
    const days = clampInt(c.req.query("days"), 14, 1, 30);
    const dates = lastNDays(days);
    const keys = dates.map((d) => `daily-total:${d}`);
    const values = await mgetAligned(keys);

    const trend = dates.map((date, i) => ({
      date,
      label: new Date(date + "T00:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric" }),
      views: values[i] || 0,
    }));

    return c.json(trend);
  } catch (err) {
    return fail(c, "Failed to fetch trend data", err);
  }
});

/* Category breakdown — views grouped by section */
app.get("/make-server-d2841b3b/analytics/categories", async (c) => {
  try {
    const keys = ALL_PATHS.map((p) => `pageviews:${p}`);
    const values = await mgetAligned(keys);

    const categories: Record<string, { views: number; pages: number }> = {};
    ALL_PATHS.forEach((path, i) => {
      const cat = pathCategory(path);
      if (!categories[cat]) categories[cat] = { views: 0, pages: 0 };
      const views = values[i] || 0;
      if (views > 0) {
        categories[cat].views += views;
        categories[cat].pages += 1;
      }
    });

    const result = Object.entries(categories)
      .map(([category, data]) => ({
        category,
        label: category.charAt(0).toUpperCase() + category.slice(1),
        ...data,
      }))
      .filter((c) => c.views > 0)
      .sort((a, b) => b.views - a.views);

    return c.json(result);
  } catch (err) {
    return fail(c, "Failed to fetch category breakdown", err);
  }
});

/* Engagement scores — combined views + feedback per component */
app.get("/make-server-d2841b3b/analytics/engagement", async (c) => {
  try {
    const componentPaths = COMPONENT_PATHS;

    const viewKeys = componentPaths.map((p) => `pageviews:${p}`);
    const viewValues = await mgetAligned(viewKeys);

    const slugs = componentPaths.map((p) => p.split("/").pop()!);
    const fbKeys = slugs.map((s) => `feedback-stats:${s}`);
    const fbValues = await mgetAligned(fbKeys);

    const items = componentPaths.map((path, i) => {
      const views = viewValues[i] || 0;
      const fb = fbValues[i] || { up: 0, down: 0 };
      const feedbackTotal = (fb.up || 0) + (fb.down || 0);
      // Engagement = views + weighted feedback (feedback is rarer, worth more)
      const engagement = views + feedbackTotal * 5;
      const satisfaction = feedbackTotal > 0 ? Math.round(((fb.up || 0) / feedbackTotal) * 100) : null;

      return {
        path,
        slug: slugs[i],
        label: pathLabel(path),
        category: pathCategory(path),
        views,
        feedbackUp: fb.up || 0,
        feedbackDown: fb.down || 0,
        feedbackTotal,
        satisfaction,
        engagement,
      };
    })
      .filter((item) => item.views > 0 || item.feedbackTotal > 0)
      .sort((a, b) => b.engagement - a.engagement);

    return c.json(items.slice(0, 20));
  } catch (err) {
    return fail(c, "Failed to fetch engagement data", err);
  }
});

/* ================================================================ */
/*  DASHBOARD SUMMARY — single aggregated endpoint                  */
/* ================================================================ */
app.get("/make-server-d2841b3b/analytics/dashboard", async (c) => {
  try {
    // Fetch all globals in parallel
    const [totalViews, uniquePages, feedbackCount] = await mgetAligned([
      "global:total-views",
      "global:unique-pages",
      "global:feedback-count",
    ]);

    // Today's views
    const today = new Date().toISOString().split("T")[0];
    const todayViews = (await kv.get(`daily-total:${today}`)) || 0;

    // Yesterday's views for comparison
    const yesterday = new Date(Date.now() - 86400000).toISOString().split("T")[0];
    const yesterdayViews = (await kv.get(`daily-total:${yesterday}`)) || 0;

    // Calculate change percentage
    const viewsChange = yesterdayViews > 0 ? Math.round(((todayViews - yesterdayViews) / yesterdayViews) * 100) : todayViews > 0 ? 100 : 0;

    // Aggregate satisfaction from all feedback
    const componentPaths = COMPONENT_PATHS;
    const slugs = componentPaths.map((p) => p.split("/").pop()!);
    const fbKeys = slugs.map((s) => `feedback-stats:${s}`);
    const fbValues = await mgetAligned(fbKeys);

    let totalUp = 0;
    let totalDown = 0;
    let componentsWithFeedback = 0;
    fbValues.forEach((fb) => {
      if (fb) {
        totalUp += fb.up || 0;
        totalDown += fb.down || 0;
        if ((fb.up || 0) + (fb.down || 0) > 0) componentsWithFeedback++;
      }
    });

    const totalFeedback = totalUp + totalDown;
    const avgSatisfaction = totalFeedback > 0 ? Math.round((totalUp / totalFeedback) * 100) : 0;

    return c.json({
      totalViews: totalViews || 0,
      uniquePagesVisited: Array.isArray(uniquePages) ? uniquePages.length : 0,
      totalPages: ALL_PATHS.length,
      totalFeedback: feedbackCount || 0,
      todayViews,
      yesterdayViews,
      viewsChange,
      feedbackUp: totalUp,
      feedbackDown: totalDown,
      avgSatisfaction,
      componentsWithFeedback,
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    return fail(c, "Failed to fetch dashboard summary", err);
  }
});

Deno.serve(app.fetch);