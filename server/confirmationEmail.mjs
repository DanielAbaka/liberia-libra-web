/**
 * Applicant confirmation emails after a Google Form is recorded.
 * Production sends through a Google Apps Script mailer owned by the office.
 */

import fs from "node:fs";
import path from "node:path";

const OFFICE_EMAIL = "liberialibrainc@gmail.com";
const OFFICE_PHONE = "+231 777 000 031";
const OFFICE_WHATSAPP = "+231 777 000 031";
const NEXT_COHORT = "January 25, 2027";

/**
 * @returns {string}
 */
export function createConfirmationReference() {
  const now = new Date();
  const stamp = [
    now.getUTCFullYear(),
    String(now.getUTCMonth() + 1).padStart(2, "0"),
    String(now.getUTCDate()).padStart(2, "0"),
    String(now.getUTCHours()).padStart(2, "0"),
    String(now.getUTCMinutes()).padStart(2, "0"),
    String(now.getUTCSeconds()).padStart(2, "0"),
  ].join("");
  const suffix = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `LL-${stamp}-${suffix}`;
}

/**
 * @param {string} form
 * @param {Record<string, string>} fields
 * @param {string} reference
 */
export function buildConfirmationEmail(form, fields, reference) {
  const email = String(fields.email || "").trim();
  const name =
    String(fields.fullName || fields.name || "").trim() || "Applicant";

  if (form === "contact") {
    return {
      to: email,
      subject: `Liberia Libra message received — ${reference}`,
      body: [
        `Hello ${name},`,
        "",
        "Liberia Libra Incorporated received your website message.",
        `Reference: ${reference}`,
        "",
        "We will get back to you soon.",
        "",
        officeFooter(),
      ].join("\n"),
    };
  }

  if (form === "scholarship") {
    return {
      to: email,
      subject: `Liberia Libra scholarship application received — ${reference}`,
      body: [
        `Hello ${name},`,
        "",
        "Liberia Libra Incorporated received your scholarship application.",
        `Reference: ${reference}`,
        `Program: ${fields.program || "Not specified"}`,
        "",
        "Keep this email as proof of your application. We will review it and follow up by email or phone. An application does not guarantee an award.",
        "",
        officeFooter(),
      ].join("\n"),
    };
  }

  const program = fields.program || "Training";
  const course = fields.trainingCourse || fields.course || "";
  const level = fields.trainingLevel || "";
  const lines = [
    `Hello ${name},`,
    "",
    "Liberia Libra Incorporated received your training pre-enrollment.",
    `Reference: ${reference}`,
    `Program: ${program}`,
  ];
  if (level) lines.push(`Training level: ${level}`);
  if (course) lines.push(`Course: ${course}`);
  lines.push(
    `Next cohort start: ${NEXT_COHORT}`,
    "",
    "Keep this email as proof of pre-enrollment. The Admission team will confirm by email or phone within 24 hours.",
    "",
    officeFooter()
  );

  return {
    to: email,
    subject: `Liberia Libra pre-enrollment received — ${reference}`,
    body: lines.join("\n"),
  };
}

function officeFooter() {
  return [
    "Liberia Libra Incorporated",
    `Email: ${OFFICE_EMAIL}`,
    `Phone / WhatsApp: ${OFFICE_PHONE} / ${OFFICE_WHATSAPP}`,
    "https://www.libraincorporated.com/",
  ].join("\n");
}

function isEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value || ""));
}

/**
 * @param {{ form: string, fields: Record<string, string>, reference: string }} input
 * @param {{ webAppUrl?: string, secret?: string, allowLocalLog?: boolean }} [options]
 * @returns {Promise<{ emailSent: boolean, email: string }>}
 */
export async function sendConfirmationEmail(input, options = {}) {
  const message = buildConfirmationEmail(input.form, input.fields, input.reference);
  if (!isEmail(message.to)) {
    return { emailSent: false, email: message.to };
  }

  const webAppUrl = String(options.webAppUrl || "").trim();
  if (webAppUrl) {
    try {
      const response = await fetch(webAppUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          secret: options.secret || "",
          to: message.to,
          subject: message.subject,
          body: message.body,
        }),
        redirect: "follow",
      });
      const data = await response.json().catch(() => null);
      return { emailSent: Boolean(data && data.ok === true), email: message.to };
    } catch {
      return { emailSent: false, email: message.to };
    }
  }

  if (options.allowLocalLog) {
    writeLocalLog({
      at: new Date().toISOString(),
      reference: input.reference,
      form: input.form,
      ...message,
    });
  }

  return { emailSent: false, email: message.to };
}

function writeLocalLog(entry) {
  try {
    const dir = path.join(process.cwd(), "server", "data");
    fs.mkdirSync(dir, { recursive: true });
    const file = path.join(dir, "confirmation-emails.json");
    const current = fs.existsSync(file)
      ? JSON.parse(fs.readFileSync(file, "utf8"))
      : [];
    const rows = Array.isArray(current) ? current : [];
    rows.push(entry);
    fs.writeFileSync(file, JSON.stringify(rows.slice(-50), null, 2));
  } catch {
    // Local logging is optional.
  }
}
