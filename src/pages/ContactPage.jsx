import { useState } from "react";
import {
  isGoogleFormDirectConfigured,
  submitGoogleFormDirect,
} from "../config/googleFormDirect.js";
import {
  toGoogleFormEmbedUrl,
  toGoogleFormFullPageUrl,
} from "../lib/googleFormEmbed.js";
import { submitContactToSheet } from "../lib/submitContactToSheet.js";
import { COMPANY_CONTACT, MAP_EMBED_URL, MAP_LINK_URL } from "../data/companyContact.js";
import { ContactPhoneLinks } from "../components/ContactPhoneLinks.jsx";
import { FormFollowUp, formSubmitErrorMessage } from "../components/FormFollowUp.jsx";
import { PrivacyNote } from "../components/PrivacyNote.jsx";
import {
  PHONE_ERROR,
  PHONE_HINT,
  normalizeLiberiaPhone,
  sanitizePhoneInput,
} from "../lib/phoneNumber.js";

/** Google Form share link (forms.gle or docs.google.com/.../viewform). Embeds on Contact; leave "" to use the built-in form + Apps Script → Sheet instead. */
const GOOGLE_CONTACT_FORM_URL = "";

function errorMessage(code) {
  switch (code) {
    case "not_configured":
      return "This form is not connected yet. Please email us directly or try again later.";
    case "forbidden":
      return "Form configuration error. Please contact us by email.";
    case "busy":
      return "Too many requests. Please wait a moment and try again.";
    case "phone":
      return PHONE_ERROR;
    default:
      return formSubmitErrorMessage(code);
  }
}

export function ContactPage() {
  const googleFormEmbed = toGoogleFormEmbedUrl(GOOGLE_CONTACT_FORM_URL);
  const googleFormFullPage = toGoogleFormFullPageUrl(GOOGLE_CONTACT_FORM_URL);

  const [submitting, setSubmitting] = useState(false);
  /** @type {{ type: 'success', confirmation?: object, emailSent?: boolean } | { type: 'no_sheet' } | { type: 'error', code: string } | null} */
  const [feedback, setFeedback] = useState(null);

  async function handleSubmit(e) {
    e.preventDefault();
    setFeedback(null);
    const form = e.currentTarget;
    const fd = new FormData(form);
    const phone = normalizeLiberiaPhone(fd.get("phone"));
    if (!phone) {
      setFeedback({ type: "error", code: "phone" });
      return;
    }
    const fields = {
      name: String(fd.get("name") || "").trim(),
      email: String(fd.get("email") || "").trim(),
      phone,
      message: String(fd.get("message") || "").trim(),
    };

    setSubmitting(true);

    if (isGoogleFormDirectConfigured()) {
      const result = await submitGoogleFormDirect(fields);
      if (result.ok) {
        setFeedback({
          type: "success",
          confirmation: result.confirmation || null,
          emailSent: Boolean(result.emailSent),
        });
        form.reset();
      } else {
        setFeedback({ type: "error", code: result.error || "unknown" });
      }
      setSubmitting(false);
      return;
    }

    const result = await submitContactToSheet(fields);
    setSubmitting(false);

    if (result.ok) {
      setFeedback({ type: "success" });
      form.reset();
      return;
    }

    if (result.error === "not_configured") {
      setFeedback({ type: "no_sheet" });
      form.reset();
      return;
    }

    setFeedback({ type: "error", code: result.error || "unknown" });
  }

  return (
    <div className="min-h-[50vh] overflow-x-hidden bg-[var(--color-ll-page)] px-3 py-10 sm:px-6 sm:py-16">
      <div className="mx-auto grid max-w-[1120px] grid-cols-1 gap-8 min-[480px]:gap-10 lg:grid-cols-2 lg:gap-12">
        <div className="min-w-0">
          <h1 className="font-[family-name:var(--font-display)] text-2xl font-bold leading-tight text-[#1a1a4b] min-[400px]:text-3xl sm:text-4xl">
            Contact
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-neutral-600 sm:text-base">
            {googleFormEmbed
              ? "Reach us by email, visit during office hours, or use the Google form — responses are saved for our team automatically."
              : "Reach us by email, visit during office hours, or send a message using the form—we’ll get back to you as soon as we can."}
          </p>
          <ul className="mt-6 space-y-3 text-xs sm:mt-8 sm:space-y-4 sm:text-sm">
            <li>
              <strong className="text-neutral-900">Address</strong>
              <br />
              <span className="text-neutral-600">
                Adjacent Aminata Filling Station, Caldwell Road,
                <br />
                Monrovia Liberia
              </span>
            </li>
            <li>
              <strong className="text-neutral-900">Phone</strong>
              <div className="mt-1">
                <ContactPhoneLinks />
              </div>
            </li>
            <li>
              <strong className="text-neutral-900">Email</strong>
              <br />
              <a
                href="mailto:liberialibrainc@gmail.com"
                className="break-all text-[var(--color-ll-accent)] hover:underline sm:break-normal"
              >
                liberialibrainc@gmail.com
              </a>
            </li>
            <li>
              <strong className="text-neutral-900">Hours</strong>
              <br />
              <span className="text-neutral-600">{COMPANY_CONTACT.hoursDisplay}</span>
            </li>
          </ul>
          <div className="mt-6 overflow-hidden rounded-2xl border border-neutral-200/90 bg-white shadow-card sm:mt-8">
            <iframe
              title="Map of Liberia Libra office adjacent to Aminata Filling Station, Caldwell Road, Monrovia"
              className="h-52 w-full border-0 min-[400px]:h-60 sm:h-64"
              loading="lazy"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
              src={MAP_EMBED_URL}
            />
            <p className="border-t border-neutral-200/90 px-3 py-2 text-xs text-neutral-600 sm:px-4 sm:text-sm">
              Adjacent Aminata Filling Station, Caldwell Road.{" "}
              <a
                href={MAP_LINK_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-[var(--color-ll-accent)] hover:underline"
              >
                Open in Maps
              </a>
            </p>
          </div>
        </div>

        <div className="min-w-0">
          {googleFormEmbed ? (
            <div className="overflow-hidden rounded-2xl border border-neutral-200/90 bg-white shadow-card">
              <div className="border-b border-neutral-200/90 px-4 py-3 sm:px-6">
                <p className="text-sm font-medium text-neutral-900">Contact form</p>
                <p className="mt-1 text-xs text-neutral-600">
                  Having trouble with the embedded form?{" "}
                  <a
                    href={googleFormFullPage}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-medium text-[var(--color-ll-accent)] hover:underline"
                  >
                    Open it in a new tab
                  </a>
                  .
                </p>
              </div>
              <iframe
                title="Contact — Google Form"
                src={googleFormEmbed}
                className="h-[min(920px,85vh)] w-full border-0 bg-neutral-50/50"
                loading="lazy"
              />
            </div>
          ) : null}

          {!googleFormEmbed ? (
            <form
              onSubmit={handleSubmit}
              className="rounded-2xl border border-neutral-200/90 bg-white p-4 shadow-card sm:p-6"
            >
              <div className="space-y-3 sm:space-y-4">
                <div>
                  <label
                    htmlFor="name"
                    className="block text-xs font-medium text-neutral-900 sm:text-sm"
                  >
                    Name *
                  </label>
                  <input
                    id="name"
                    name="name"
                    required
                    disabled={submitting}
                    className="mt-1 w-full min-h-11 rounded-xl border border-neutral-200 bg-neutral-50/80 px-3 py-2.5 text-base text-neutral-900 outline-none transition focus:border-[var(--color-ll-accent)] focus:ring-2 focus:ring-[var(--color-ll-accent)]/20 enabled:hover:border-neutral-300 sm:text-sm disabled:opacity-60"
                  />
                </div>
                <div>
                  <label
                    htmlFor="email"
                    className="block text-xs font-medium text-neutral-900 sm:text-sm"
                  >
                    Email *
                  </label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    required
                    autoComplete="email"
                    disabled={submitting}
                    className="mt-1 w-full min-h-11 rounded-xl border border-neutral-200 bg-neutral-50/80 px-3 py-2.5 text-base text-neutral-900 outline-none transition focus:border-[var(--color-ll-accent)] focus:ring-2 focus:ring-[var(--color-ll-accent)]/20 enabled:hover:border-neutral-300 sm:text-sm disabled:opacity-60"
                  />
                </div>
                <div>
                  <label
                    htmlFor="phone"
                    className="block text-xs font-medium text-neutral-900 sm:text-sm"
                  >
                    Phone *
                  </label>
                  <input
                    id="phone"
                    name="phone"
                    type="tel"
                    inputMode="tel"
                    required
                    autoComplete="tel"
                    placeholder="+231 777 000 031"
                    maxLength={22}
                    disabled={submitting}
                    onInput={(e) => {
                      e.currentTarget.value = sanitizePhoneInput(e.currentTarget.value);
                    }}
                    className="mt-1 w-full min-h-11 rounded-xl border border-neutral-200 bg-neutral-50/80 px-3 py-2.5 text-base text-neutral-900 outline-none transition focus:border-[var(--color-ll-accent)] focus:ring-2 focus:ring-[var(--color-ll-accent)]/20 enabled:hover:border-neutral-300 sm:text-sm disabled:opacity-60"
                  />
                  <p className="mt-1 text-xs text-neutral-500">{PHONE_HINT}</p>
                </div>
                <div>
                  <label
                    htmlFor="message"
                    className="block text-xs font-medium text-neutral-900 sm:text-sm"
                  >
                    Message *
                  </label>
                  <textarea
                    id="message"
                    name="message"
                    required
                    rows={5}
                    disabled={submitting}
                    className="mt-1 w-full rounded-xl border border-neutral-200 bg-neutral-50/80 px-3 py-2.5 text-base text-neutral-900 outline-none transition focus:border-[var(--color-ll-accent)] focus:ring-2 focus:ring-[var(--color-ll-accent)]/20 enabled:hover:border-neutral-300 sm:text-sm disabled:opacity-60"
                  />
                </div>
              </div>
              {feedback?.type === "error" ? (
                <p className="mt-4 text-sm text-red-600" role="alert">
                  {errorMessage(feedback.code)}
                </p>
              ) : null}
              {feedback?.type === "success" ? (
                <FormFollowUp
                  confirmation={feedback.confirmation}
                  emailSent={feedback.emailSent}
                >
                  Thank you — your message was received. We’ll get back to you soon.
                </FormFollowUp>
              ) : null}
              {feedback?.type === "no_sheet" ? (
                <p className="mt-4 text-sm text-neutral-600" role="status">
                  Configure{" "}
                  <code className="rounded bg-neutral-100 px-1 py-0.5 text-xs">
                    src/config/googleFormDirect.js
                  </code>{" "}
                  for Google Forms POST, or add{" "}
                  <code className="rounded bg-neutral-100 px-1 py-0.5 text-xs">
                    VITE_GOOGLE_SHEETS_WEBAPP_URL
                  </code>{" "}
                  for the Apps Script sheet. For now, please email{" "}
                  <a
                    href="mailto:liberialibrainc@gmail.com"
                    className="font-semibold text-[var(--color-ll-accent)] hover:underline"
                  >
                    liberialibrainc@gmail.com
                  </a>{" "}
                  with your message so we can respond.
                </p>
              ) : null}
              <PrivacyNote>
                We use your name, email, phone, and message only to respond to you.
              </PrivacyNote>
              <button
                type="submit"
                disabled={submitting}
                className="mt-5 w-full min-h-11 rounded-xl bg-[var(--color-ll-accent)] py-3 text-sm font-semibold text-white shadow-lg shadow-[var(--color-ll-accent)]/30 transition hover:brightness-110 hover:shadow-xl enabled:active:scale-[0.99] disabled:opacity-70 sm:mt-6 sm:w-auto sm:px-8"
              >
                {submitting ? "Sending…" : "Send message"}
              </button>
            </form>
          ) : null}
        </div>
      </div>
    </div>
  );
}
