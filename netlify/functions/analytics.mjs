import {
  canReadStats,
  recordPageView,
  summarizePageViews,
} from "../../server/analyticsStore.mjs";

const headers = {
  "Content-Type": "application/json; charset=utf-8",
  "Cache-Control": "no-store",
};

export async function handler(event) {
  if (event.httpMethod === "OPTIONS") {
    return { statusCode: 204, headers, body: "" };
  }

  const path = `${event.path || ""} ${event.rawUrl || ""}`;
  const isSummary =
    path.includes("/summary") || event.queryStringParameters?.summary === "1";

  if (event.httpMethod === "GET" && isSummary) {
    const key = event.queryStringParameters?.key || "";
    const expected = process.env.STATS_ACCESS_KEY || "";
    if (!canReadStats(key, expected, false)) {
      return {
        statusCode: 403,
        headers,
        body: JSON.stringify({ ok: false, error: "forbidden" }),
      };
    }
    return {
      statusCode: 200,
      headers,
      body: JSON.stringify(summarizePageViews()),
    };
  }

  if (event.httpMethod !== "POST") {
    return {
      statusCode: 405,
      headers,
      body: JSON.stringify({ ok: false, error: "validation" }),
    };
  }

  let payload = {};
  try {
    payload = JSON.parse(event.body || "{}");
  } catch {
    return {
      statusCode: 400,
      headers,
      body: JSON.stringify({ ok: false, error: "validation" }),
    };
  }

  const result = recordPageView(payload);
  return {
    statusCode: result.ok ? 200 : 400,
    headers,
    body: JSON.stringify(result),
  };
}
