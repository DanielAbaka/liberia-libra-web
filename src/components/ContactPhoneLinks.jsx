import { COMPANY_CONTACT } from "../data/companyContact.js";
import { telHref, whatsappHref } from "../lib/contactLinks.js";

const WHATSAPP_PREFILL =
  "Hello Liberia Libra, I would like to ask about your programs.";

export function ContactPhoneLinks({ compact = false }) {
  return (
    <ul className={compact ? "space-y-2" : "space-y-2.5"}>
      {COMPANY_CONTACT.phones.map((phone) => (
        <li key={phone.e164} className="flex flex-wrap items-center gap-2">
          <a
            href={telHref(phone.e164)}
            className="font-medium text-[var(--color-ll-accent)] hover:underline"
          >
            {phone.display}
          </a>
          {phone.whatsapp ? (
            <a
              href={whatsappHref(phone.whatsapp, WHATSAPP_PREFILL)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-8 items-center rounded-full border border-[#128C7E]/30 bg-[#25D366]/10 px-2.5 py-1 text-[0.65rem] font-semibold uppercase tracking-wide text-[#0f7a4a] hover:bg-[#25D366]/20"
            >
              WhatsApp
            </a>
          ) : null}
        </li>
      ))}
    </ul>
  );
}
