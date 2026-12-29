import { lookupCertificate } from "../../server/certificateLookup.mjs";

export async function handler(event) {
  const headers = {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
  };

  if (event.httpMethod === "OPTIONS") {
    return { statusCode: 204, headers, body: "" };
  }

  if (event.httpMethod !== "GET") {
    return {
      statusCode: 405,
      headers,
      body: JSON.stringify({ ok: false, error: "validation" }),
    };
  }

  const result = await lookupCertificate(event.queryStringParameters?.id || "", {
    webAppUrl: process.env.GOOGLE_CERTIFICATES_WEBAPP_URL || "",
  });

  return {
    statusCode: result.ok ? 200 : result.error === "network" ? 502 : 400,
    headers,
    body: JSON.stringify(result),
  };
}
