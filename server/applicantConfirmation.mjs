/**
 * Build and send an applicant confirmation email after a form is recorded.
 */

const OFFICE_EMAIL = "liberialibrainc@gmail.com";
const OFFICE_PHONE = "+231 777 000 031";

/**
 * @param {string} formId
 * @param {Record<string, string>} fields
 */
export function buildApplicantConfirmation(formId, fields) {
  const submittedAt = new Date();
  const reference = makeReference(submittedAt);
  const email = String(fields.email || "").trim();
  const name =
    String(fields.fullName || fields.name || "").trim() || "Applicant";

  const lines = [
    `Reference: ${reference}`,
    `Date: ${submittedAt.toISOString().slice(0, 10)}`,
    `Name: ${name}`,
    `Email: ${email}`,
  ];

  if (fields.phone) lines.push(`Phone: ${fields.phone}`);

  let title = "Website message confirmation";
  let intro =
    "Thank you for contacting Liberia Libra Incorporated. This email is your copy of the message we received.";

  if (formId === "ict" || formId === "vocational" || formId === "professional") {
    title = "Training pre-enrollment confirmation";
    intro =
      "Thank you for your pre-enrollment. This email is your copy of the details we received. Keep it as proof of pre-enrollment.";
    if (fields.program) lines.push(`Program: ${fields.program}`);
    if (fields.trainingLevel) lines.push(`Training level: ${fields.trainingLevel}`);
    if (fields.trainingCourse) lines.push(`Course: ${fields.trainingCourse}`);
    if (fields.course) lines.push(`Course: ${fields.course}`);
  } else if (formId === "scholarship") {
    title = "Scholarship application confirmation";
    intro =
      "Thank you for your scholarship application. This email is your copy of the details we received. An application does not guarantee an award.";
    if (fields.program) lines.push(`Program: ${fields.program}`);
    if (fields.education) lines.push(`Education: ${fields.education}`);
    if (fields.county) lines.push(`County: ${fields.county}`);
  } else if (fields.message) {
    lines.push(`Message: ${fields.message}`);
  }

  const body = [
    `Hello ${name},`,
    "",
    intro,
    "",
    ...lines,
    "",
    "The Admission team will follow up by email or phone within 24 hours for training pre-enrollment.",
    `Office: ${OFFICE_PHONE} · ${OFFICE_EMAIL}`,
    "Adjacent Aminata Filling Station, Caldwell Road, Monrovia, Liberia",
    "",
    "Liberia Libra Incorporated",
    "Driving Productivity & Innovation",
  ].join("\n");

  return {
    reference,
    submittedAt: submittedAt.toISOString(),
    email,
    name,
    title,
    subject: `Liberia Libra ${title} (${reference})`,
    body,
    lines,
  };
}

/**
 * @param {ReturnType<typeof buildApplicantConfirmation>} confirmation
 * @param {{ mailerUrl?: string, mailerSecret?: string }} [options]
 */
export async function sendApplicantConfirmation(confirmation, options = {}) {
  const mailerUrl = String(options.mailerUrl || "").trim();
  if (!mailerUrl) {
    return { sent: false, reason: "not_configured" };
  }
  if (!isEmail(confirmation.email)) {
    return { sent: false, reason: "validation" };
  }

  try {
    const body = new URLSearchParams({
      secret: String(options.mailerSecret || ""),
      to: confirmation.email,
      subject: confirmation.subject,
      body: confirmation.body,
    });
    const response = await fetch(mailerUrl, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8" },
      body: body.toString(),
      redirect: "follow",
    });
    const text = await response.text();
    let data = null;
    try {
      data = JSON.parse(text);
    } catch {
      data = null;
    }
    if (response.ok && data && data.ok === true) {
      return { sent: true };
    }
    return { sent: false, reason: "rejected" };
  } catch {
    return { sent: false, reason: "network" };
  }
}

function makeReference(date) {
  const stamp = date.toISOString().slice(0, 10).replace(/-/g, "");
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `LL-${stamp}-${rand}`;
}

function isEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value || "").trim());
}
