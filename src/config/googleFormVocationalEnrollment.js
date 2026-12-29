/**
 * Vocational Track — Course pre-enrollment → Google Forms (`…/formResponse`, `no-cors`).
 *
 * Published link may use `/forms/d/1AL16VqUQUwfBcoAvmHuA6BHsa9uM7u2IHCNWDa5CkhM/viewform` (redirects to `/d/e/…`).
 *
 * Fields (order): Program, Course, Full name, Email, Phone, Message.
 */

import { submitConfirmedGoogleForm } from "../lib/submitConfirmedGoogleForm.js";

export const GOOGLE_FORM_VOCATIONAL_ENROLLMENT = {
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
};

function isEntryId(v) {
  return typeof v === "string" && v.startsWith("entry.");
}

export function isGoogleVocationalEnrollmentConfigured() {
  const { actionUrl, entries } = GOOGLE_FORM_VOCATIONAL_ENROLLMENT;
  if (typeof actionUrl !== "string" || !actionUrl.includes("/formResponse")) return false;
  const required = [
    entries.program,
    entries.course,
    entries.fullName,
    entries.email,
    entries.message,
  ];
  if (!required.every(isEntryId)) return false;
  if (entries.phone && !isEntryId(entries.phone)) return false;
  return true;
}

/**
 * @param {{
 *   program: string,
 *   course: string,
 *   fullName: string,
 *   email: string,
 *   phone: string,
 *   message: string,
 * }} fields
 */
export async function submitGoogleVocationalEnrollmentDirect(fields) {
  return submitConfirmedGoogleForm("vocational", {
    program: fields.program,
    course: fields.course,
    fullName: fields.fullName,
    email: fields.email,
    phone: fields.phone || "",
    message: fields.message.trim(),
  });
}
