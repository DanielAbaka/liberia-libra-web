import { COMPANY_CONTACT, PRIMARY_PHONE } from "../data/companyContact.js";
import { telHref, whatsappHref } from "../lib/contactLinks.js";
import { ConfirmationReceipt } from "./ConfirmationReceipt.jsx";

export function FormFollowUp({ children, confirmation, emailSent }) {
  return (
    <div
      className="mt-4 rounded-xl border border-[var(--color-ll-accent)]/25 bg-red-50/60 px-3 py-3 text-sm leading-relaxed text-neutral-800 sm:px-4"
      role="status"
    >
      <p className="font-semibold text-[var(--color-ll-accent)]">{children}</p>
      <ConfirmationReceipt confirmation={confirmation} emailSent={emailSent} />
      <p className="mt-2 text-neutral-700">
        If you do not hear from us, call{" "}
        <a
          href={telHref(PRIMARY_PHONE.e164)}
          className="font-semibold text-[var(--color-ll-accent)] hover:underline"
        >
          {PRIMARY_PHONE.display}
        </a>{" "}
        or{" "}
        <a
          href={whatsappHref(
            PRIMARY_PHONE.whatsapp,
            "Hello Liberia Libra, I just submitted a form on your website."
          )}
          target="_blank"
          rel="noopener noreferrer"
          className="font-semibold text-[var(--color-ll-accent)] hover:underline"
        >
          WhatsApp
        </a>
        , or email{" "}
        <a
          href={`mailto:${COMPANY_CONTACT.email}`}
          className="font-semibold text-[var(--color-ll-accent)] hover:underline"
        >
          {COMPANY_CONTACT.email}
        </a>
        .
      </p>
    </div>
  );
}

export function formSubmitErrorMessage(code) {
  switch (code) {
    case "validation":
      return "Please check the required fields and try again.";
    case "phone":
      return "Enter a valid Liberian phone number, for example +231 777 000 031.";
    case "rejected":
      return "We could not confirm this submission. Please try again, or contact us on WhatsApp.";
    case "network":
      return "We could not reach the form. Check your connection and try again.";
    default:
      return "Something went wrong. Please try again or contact us on WhatsApp.";
  }
}
