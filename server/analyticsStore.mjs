import fs from "node:fs";
import path from "node:path";

const MAX_EVENTS = 5000;
const memory = {
  events: [],
};

function storePath() {
  return path.join(process.cwd(), "server", "data", "pageviews.json");
}

function readDisk() {
  try {
    const raw = fs.readFileSync(storePath(), "utf8");
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed?.events)) return parsed.events;
  } catch {
    // First run or unreadable store.
  }
  return [];
}

function writeDisk(events) {
  try {
    fs.mkdirSync(path.dirname(storePath()), { recursive: true });
    fs.writeFileSync(storePath(), JSON.stringify({ events }, null, 2));
  } catch {
    // Disk may be read-only in some hosts; memory still works for this process.
  }
}

function loadEvents() {
  if (memory.events.length === 0) {
    memory.events = readDisk();
  }
  return memory.events;
}

/**
 * @param {{ path?: string, title?: string, referrer?: string }} input
 */
export function recordPageView(input) {
  const pagePath = String(input?.path || "/").slice(0, 200);
  if (!pagePath.startsWith("/") || pagePath.startsWith("/stats")) {
    return { ok: false, error: "validation" };
  }

  const events = loadEvents();
  events.push({
    path: pagePath,
    title: String(input?.title || "").slice(0, 160),
    referrer: String(input?.referrer || "").slice(0, 300),
    ts: Date.now(),
  });
  if (events.length > MAX_EVENTS) {
    events.splice(0, events.length - MAX_EVENTS);
  }
  memory.events = events;
  writeDisk(events);
  return { ok: true };
}

export function summarizePageViews() {
  const events = loadEvents();
  /** @type {Record<string, number>} */
  const counts = {};
  for (const event of events) {
    counts[event.path] = (counts[event.path] || 0) + 1;
  }
  const pages = Object.entries(counts)
    .map(([pagePath, views]) => ({ path: pagePath, views }))
    .sort((a, b) => b.views - a.views || a.path.localeCompare(b.path));
  return { ok: true, total: events.length, pages };
}

/**
 * @param {string | undefined} provided
 * @param {string | undefined} expected
 * @param {boolean} allowOpenDev
 */
export function canReadStats(provided, expected, allowOpenDev) {
  if (allowOpenDev && !expected) return true;
  if (!expected) return false;
  return String(provided || "") === expected;
}

/**
 * @param {import("node:http").IncomingMessage} req
 * @param {import("node:http").ServerResponse} res
 * @param {{ allowOpenDev?: boolean, statsKey?: string }} [options]
 */
export function handleAnalyticsHttp(req, res, options = {}) {
  const url = new URL(req.url || "/", "http://localhost");
  const send = (status, body) => {
    res.statusCode = status;
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.setHeader("Cache-Control", "no-store");
    res.end(JSON.stringify(body));
  };

  if (
    req.method === "GET" &&
    (url.pathname === "/summary" ||
      url.pathname.endsWith("/summary") ||
      url.searchParams.get("summary") === "1")
  ) {
    const key = url.searchParams.get("key") || "";
    if (!canReadStats(key, options.statsKey, Boolean(options.allowOpenDev))) {
      send(403, { ok: false, error: "forbidden" });
      return;
    }
    send(200, summarizePageViews());
    return;
  }

  if (req.method !== "POST") {
    send(405, { ok: false, error: "validation" });
    return;
  }

  const chunks = [];
  req.on("data", (chunk) => chunks.push(chunk));
  req.on("end", () => {
    let payload = {};
    try {
      payload = JSON.parse(Buffer.concat(chunks).toString("utf8") || "{}");
    } catch {
      send(400, { ok: false, error: "validation" });
      return;
    }
    const result = recordPageView(payload);
    send(result.ok ? 200 : 400, result);
  });
}
