import {
  checkInEventTicket,
  getPublicEvent,
  listPublicEvents,
  lookupEventTicket,
  registerForEvent,
} from "../../server/eventTickets.mjs";

const headers = {
  "Content-Type": "application/json; charset=utf-8",
  "Cache-Control": "no-store",
};

function optionsFromEnv() {
  return {
    webAppUrl: process.env.GOOGLE_EVENTS_WEBAPP_URL || "",
    staffKey: process.env.EVENTS_STAFF_KEY || "",
    allowOpenDev: false,
    allowLocalStore: false,
  };
}

function statusFor(result) {
  if (result.ok) return 200;
  if (result.error === "network") return 502;
  if (result.error === "forbidden") return 403;
  if (result.error === "not_configured") return 503;
  if (result.error === "not_found") return 404;
  return 400;
}

export async function handler(event) {
  if (event.httpMethod === "OPTIONS") {
    return { statusCode: 204, headers, body: "" };
  }

  const options = optionsFromEnv();

  if (event.httpMethod === "GET") {
    const action = event.queryStringParameters?.action || "list";
    if (action === "list") {
      const result = await listPublicEvents(options);
      return {
        statusCode: statusFor(result),
        headers,
        body: JSON.stringify(result),
      };
    }
    if (action === "event") {
      const result = await getPublicEvent(
        event.queryStringParameters?.id || "",
        options
      );
      return {
        statusCode: statusFor(result),
        headers,
        body: JSON.stringify(result),
      };
    }
    if (action === "ticket") {
      const result = await lookupEventTicket(
        event.queryStringParameters?.id || "",
        options
      );
      return {
        statusCode: statusFor(result),
        headers,
        body: JSON.stringify(result),
      };
    }
    return {
      statusCode: 400,
      headers,
      body: JSON.stringify({ ok: false, error: "validation" }),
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

  const action = String(payload.action || "register");
  const result =
    action === "checkin"
      ? await checkInEventTicket(payload, options)
      : await registerForEvent(payload, options);

  return {
    statusCode: statusFor(result),
    headers,
    body: JSON.stringify(result),
  };
}
