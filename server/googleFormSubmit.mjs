/**
 * Server-side Google Forms submit + confirmation.
 * The browser cannot read Google’s response (no CORS), so this proxy POSTs
 * the form and checks for Google’s “response has been recorded” page.
 * After a recorded submission, an applicant confirmation email is sent when
 * the office mailer is configured.
 */

import {
  buildApplicantConfirmation,
  sendApplicantConfirmation,
} from "./applicantConfirmation.mjs";
import { normalizeLiberiaPhone } from "../src/lib/phoneNumber.js";

const MAX_FIELD = 8000;

/** Keep in sync with src/config/googleForm*.js */
const FORMS = {
  contact: {
    actionUrl:
      "https://docs.google.com/forms/d/e/1FAIpQLSd5i4Pfd8QU4HCgQVUyNZw1LwehwmWUsZz0L7Offxkym4nXNA/formResponse",
    entries: {
      name: "entry.222194705",
      email: "entry.1614693902",
      phone: "entry.214850024",
      message: "entry.255019433",
    },
    required: ["name", "email", "phone", "message"],
  },
  scholarship: {
    actionUrl:
      "https://docs.google.com/forms/d/e/1FAIpQLSc-raSipReB_9Zglfyf95BGjJABI7X_WqQik2lx1ChOIpcPoA/formResponse",
    entries: {
      fullName: "entry.947810546",
      email: "entry.353251713",
      phone: "entry.1299772928",
      dateOfBirth: "entry.1817748786",
      gender: "entry.2135375622",
      county: "entry.1913697547",
      community: "entry.984681220",
      program: "entry.539381921",
      education: "entry.1856079",
      financialNeed: "entry.1691470051",
      whyProgram: "entry.250301817",
    },
    required: [
      "fullName",
      "email",
      "phone",
      "gender",
      "county",
      "community",
      "program",
      "education",
      "financialNeed",
      "whyProgram",
    ],
  },
  ict: {
    actionUrl:
      "https://docs.google.com/forms/d/e/1FAIpQLSdu9Qi91o8KiQKbPcPFXRiB87KBZQZZQH9SrX_QqxDvihh6zw/formResponse",
    entries: {
      program: "entry.1921371236",
      trainingLevel: "entry.620281169",
      trainingCourse: "entry.139638709",
      fullName: "entry.607094626",
      email: "entry.1155704004",
      phone: "entry.1019640438",
      message: "entry.1533482186",
    },
    required: [
      "program",
      "trainingLevel",
      "trainingCourse",
      "fullName",
      "email",
    ],
  },
  vocational: {
    actionUrl:
      "https://docs.google.com/forms/d/e/1FAIpQLSefegUWK4-YgtEDw_srYyFVv7h2UDfm9RWPSdL40nF_dcjljQ/formResponse",
    entries: {
      program: "entry.947810546",
      course: "entry.353251713",
      fullName: "entry.1299772928",
      email: "entry.1817748786",
      phone: "entry.2135375622",
      message: "entry.1913697547",
    },
    required: ["program", "course", "fullName", "email"],
  },
  professional: {
    actionUrl:
      "https://docs.google.com/forms/d/e/1FAIpQLSd6GGXLYRo5V1vVQXHo2osagdfyQJxyp5GQRwpBI6nzmY71pA/formResponse",
    entries: {
      program: "entry.947810546",
      course: "entry.353251713",
      fullName: "entry.1299772928",
      email: "entry.1817748786",
      phone: "entry.2135375622",
      message: "entry.1913697547",
    },
    required: ["program", "course", "fullName", "email"],
  },
};

function trimLimit(value) {
  const text = String(value ?? "").trim();
  return text.length > MAX_FIELD ? text.slice(0, MAX_FIELD) : text;
}

export function googleFormWasRecorded(html) {
  const text = String(html || "");
  return (
    /your response has been recorded/i.test(text) ||
    /data-is-response-view=["']true["']/i.test(text)
  );
}

/**
 * @param {{ form?: string, fields?: Record<string, unknown> }} payload
 * @param {{ mailerUrl?: string, mailerSecret?: string }} [options]
 * @returns {Promise<{ ok: true, emailSent: boolean, confirmation: object } | { ok: false, error: string }>}
 */
export async function submitAndConfirmGoogleForm(payload, options = {}) {
  const formId = String(payload?.form || "");
  const spec = FORMS[formId];
  if (!spec) {
    return { ok: false, error: "validation" };
  }

  const fields = payload?.fields && typeof payload.fields === "object" ? payload.fields : {};
  const cleaned = {};
  for (const key of Object.keys(spec.entries)) {
    cleaned[key] = trimLimit(fields[key]);
  }

  for (const key of spec.required) {
    if (!cleaned[key]) {
      return { ok: false, error: "validation" };
    }
  }

  if (cleaned.phone) {
    const phone = normalizeLiberiaPhone(cleaned.phone);
    if (!phone) {
      return { ok: false, error: "validation" };
    }
    cleaned.phone = phone;
  } else if (formId === "contact" || formId === "scholarship") {
    return { ok: false, error: "validation" };
  }

  const body = new URLSearchParams();
  for (const [key, entryId] of Object.entries(spec.entries)) {
    if (typeof entryId === "string" && entryId.startsWith("entry.")) {
      body.set(entryId, cleaned[key] || "");
    }
  }

  let response;
  try {
    response = await fetch(spec.actionUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8",
      },
      body: body.toString(),
      redirect: "follow",
    });
  } catch {
    return { ok: false, error: "network" };
  }

  let html = "";
  try {
    html = await response.text();
  } catch {
    return { ok: false, error: "network" };
  }

  if (googleFormWasRecorded(html)) {
    const confirmation = buildApplicantConfirmation(formId, cleaned);
    const mail = await sendApplicantConfirmation(confirmation, options);
    return {
      ok: true,
      emailSent: Boolean(mail.sent),
      confirmation: {
        reference: confirmation.reference,
        submittedAt: confirmation.submittedAt,
        email: confirmation.email,
        name: confirmation.name,
        title: confirmation.title,
        lines: confirmation.lines,
      },
    };
  }

  return { ok: false, error: "rejected" };
}

/**
 * @param {import("node:http").IncomingMessage} req
 * @param {import("node:http").ServerResponse} res
 */
export async function handleGoogleFormHttp(req, res, options = {}) {
  const send = (status, data) => {
    res.statusCode = status;
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.setHeader("Cache-Control", "no-store");
    res.end(JSON.stringify(data));
  };

  if (req.method === "OPTIONS") {
    res.statusCode = 204;
    res.end();
    return;
  }

  if (req.method !== "POST") {
    send(405, { ok: false, error: "validation" });
    return;
  }

  let raw = "";
  try {
    raw = await new Promise((resolve, reject) => {
      const chunks = [];
      req.on("data", (chunk) => chunks.push(chunk));
      req.on("end", () => resolve(Buffer.concat(chunks).toString("utf8")));
      req.on("error", reject);
    });
  } catch {
    send(400, { ok: false, error: "network" });
    return;
  }

  let payload = null;
  try {
    payload = JSON.parse(raw || "{}");
  } catch {
    send(400, { ok: false, error: "validation" });
    return;
  }

  const result = await submitAndConfirmGoogleForm(payload, options);
  send(result.ok ? 200 : result.error === "network" ? 502 : 400, result);
}
