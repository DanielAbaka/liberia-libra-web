import { submitAndConfirmGoogleForm } from "../../server/googleFormSubmit.mjs";

export async function handler(event) {
  const headers = {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
  };

  if (event.httpMethod === "OPTIONS") {
    return { statusCode: 204, headers, body: "" };
  }

  if (event.httpMethod !== "POST") {
    return {
      statusCode: 405,
      headers,
      body: JSON.stringify({ ok: false, error: "validation" }),
    };
  }

  let payload = null;
  try {
    payload = JSON.parse(event.body || "{}");
  } catch {
    return {
      statusCode: 400,
      headers,
      body: JSON.stringify({ ok: false, error: "validation" }),
    };
  }

  const result = await submitAndConfirmGoogleForm(payload, {
    mailerUrl: process.env.GOOGLE_CONFIRMATION_MAILER_URL || "",
    mailerSecret: process.env.CONFIRMATION_MAIL_SECRET || "",
  });
  return {
    statusCode: result.ok ? 200 : result.error === "network" ? 502 : 400,
    headers,
    body: JSON.stringify(result),
  };
}
