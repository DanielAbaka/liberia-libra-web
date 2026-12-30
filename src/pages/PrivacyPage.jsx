import { Link } from "react-router-dom";
import { COMPANY_CONTACT } from "../data/companyContact.js";

export function PrivacyPage() {
  return (
    <div className="min-h-[50vh] overflow-x-hidden bg-[var(--color-ll-page)] px-3 py-10 sm:px-6 sm:py-16">
      <article className="mx-auto max-w-3xl">
        <p className="text-[0.65rem] font-bold uppercase tracking-wider text-[var(--color-ll-accent-dim)] sm:text-xs">
          Legal
        </p>
        <h1 className="mt-2 font-[family-name:var(--font-display)] text-2xl font-bold leading-tight text-[#1a1a4b] min-[400px]:text-3xl sm:text-4xl">
          Privacy notice
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-neutral-600 sm:text-base">
          This notice explains how {COMPANY_CONTACT.legalName} collects and uses
          personal information submitted through this website.
        </p>
        <p className="mt-2 text-xs text-neutral-500">Last updated: 26 December 2026</p>

        <section className="mt-8 space-y-3">
          <h2 className="text-lg font-semibold text-[#1a1a4b]">Who we are</h2>
          <p className="text-sm leading-relaxed text-neutral-700 sm:text-base">
            {COMPANY_CONTACT.legalName}, {COMPANY_CONTACT.addressLine1},{" "}
            {COMPANY_CONTACT.addressLine2}. Email{" "}
            <a
              href={`mailto:${COMPANY_CONTACT.email}`}
              className="font-semibold text-[var(--color-ll-accent)] hover:underline"
            >
              {COMPANY_CONTACT.email}
            </a>
            . Phone {COMPANY_CONTACT.phoneDisplay}.
          </p>
        </section>

        <section className="mt-8 space-y-3">
          <h2 className="text-lg font-semibold text-[#1a1a4b]">What we collect</h2>
          <ul className="list-disc space-y-2 pl-5 text-sm leading-relaxed text-neutral-700 sm:text-base">
            <li>
              Contact form: name, email, phone, and message.
            </li>
            <li>
              Training pre-enrollment: program, course or level, full name, email,
              phone, and optional message.
            </li>
            <li>
              Scholarship application: full name, email, phone, date of birth,
              gender, county, community, program, education level, financial need,
              and statement.
            </li>
            <li>
              If you call, WhatsApp, or email us directly, we receive the details
              you choose to send.
            </li>
            <li>
              Anonymous page views: page path, time, and referring site. This
              does not include your name, email, or form answers.
            </li>
            <li>
              Certificate check: the certificate number you enter. A match can
              show the graduate name, program, cohort, and issue date from the
              office register.
            </li>
            <li>
              Libra FREE Event registration: full name, email, phone, and
              optional organization. The office reviews applications before
              issuing a QR ticket. Selected participants receive an email with
              the ticket number and QR code. A ticket check can show the
              participant name, event, and ticket status.
            </li>
            <li>
              Libra assistant: questions you type in the on-site assistant are
              answered in your browser from published information. They are not
              sent to the office unless you choose Contact, WhatsApp, or email.
            </li>
          </ul>
        </section>

        <section className="mt-8 space-y-3">
          <h2 className="text-lg font-semibold text-[#1a1a4b]">How we use it</h2>
          <p className="text-sm leading-relaxed text-neutral-700 sm:text-base">
            We use this information to reply to inquiries, process training
            interest, review scholarship applications, review free-event
            registrations, issue free-event tickets,
            send a confirmation copy to the email address you submit, and follow
            up about our programs and services. Anonymous page views help us see which pages people
            use. We do not sell personal information.
          </p>
        </section>

        <section className="mt-8 space-y-3">
          <h2 className="text-lg font-semibold text-[#1a1a4b]">Where it is stored</h2>
          <p className="text-sm leading-relaxed text-neutral-700 sm:text-base">
            Website forms are submitted to Google Forms so our team can review
            responses. Graduate certificate records used for public checks are
            kept in a private Google Sheet. Free-event registrations and QR
            tickets are kept in a private office register. Google processes that data under its
            own terms. We keep submissions for as long as needed to respond,
            administer training or scholarships, and meet ordinary record-keeping
            needs.
          </p>
        </section>

        <section className="mt-8 space-y-3">
          <h2 className="text-lg font-semibold text-[#1a1a4b]">Your choices</h2>
          <p className="text-sm leading-relaxed text-neutral-700 sm:text-base">
            You may ask us to access, correct, or delete personal information we
            hold about you. Email{" "}
            <a
              href={`mailto:${COMPANY_CONTACT.email}?subject=Privacy%20request`}
              className="font-semibold text-[var(--color-ll-accent)] hover:underline"
            >
              {COMPANY_CONTACT.email}
            </a>{" "}
            and we will respond as soon as we can.
          </p>
        </section>

        <p className="mt-10 text-sm">
          <Link
            to="/contact"
            className="font-semibold text-[var(--color-ll-accent)] hover:underline"
          >
            Back to contact
          </Link>
        </p>
      </article>
    </div>
  );
}
