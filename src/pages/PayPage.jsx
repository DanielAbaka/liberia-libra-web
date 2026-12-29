import { Link } from "react-router-dom";
import { COMPANY_CONTACT, PRIMARY_PHONE } from "../data/companyContact.js";
import {
  MOBILE_MONEY_ACCOUNTS,
  OTHER_FEES,
  PAYMENT_ACCOUNTS,
  PAYMENT_STEPS,
  TRAINING_FEES,
} from "../data/paymentInfo.js";
import { ContactPhoneLinks } from "../components/ContactPhoneLinks.jsx";
import { telHref, whatsappHref } from "../lib/contactLinks.js";

export function PayPage() {
  return (
    <div className="min-h-[50vh] overflow-x-hidden bg-[var(--color-ll-page)] px-3 py-10 sm:px-6 sm:py-16">
      <div className="mx-auto max-w-3xl">
        <p className="text-[0.65rem] font-bold uppercase tracking-wider text-[#5a7a2e] sm:text-xs">
          Training
        </p>
        <h1 className="mt-2 font-[family-name:var(--font-display)] text-2xl font-bold leading-tight text-[#1a1a4b] min-[400px]:text-3xl sm:text-4xl">
          How to pay
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-neutral-600 sm:text-base">
          Payment is required before classes begin. Scholarships may cover fees
          for eligible learners.
        </p>

        <ol className="mt-8 space-y-4">
          {PAYMENT_STEPS.map((step, index) => (
            <li
              key={step.title}
              className="rounded-2xl border border-neutral-200/90 bg-white p-4 shadow-card sm:p-5"
            >
              <p className="text-xs font-bold uppercase tracking-wider text-[var(--color-ll-accent)]">
                Step {index + 1}
              </p>
              <h2 className="mt-1 text-base font-semibold text-[#1a1a4b]">{step.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-neutral-700 sm:text-base">
                {step.text}
              </p>
            </li>
          ))}
        </ol>

        <section className="mt-10">
          <h2 className="font-[family-name:var(--font-display)] text-xl font-bold text-[#1a1a4b]">
            Payment options
          </h2>
          <ul className="mt-4 space-y-4">
            {PAYMENT_ACCOUNTS.map((account) => (
              <li
                key={account.accountNumber}
                className="rounded-2xl border border-neutral-200/90 bg-white p-4 shadow-card sm:p-5"
              >
                <h3 className="text-base font-semibold text-neutral-900">
                  {account.bank} {account.currency}
                </h3>
                <p className="mt-2 text-sm text-neutral-700">
                  Account number: <strong>{account.accountNumber}</strong>
                </p>
                <p className="mt-1 text-sm text-neutral-700">
                  Account name: {account.accountName}
                </p>
              </li>
            ))}
            {MOBILE_MONEY_ACCOUNTS.map((account) => (
              <li
                key={account.e164}
                className="rounded-2xl border border-neutral-200/90 bg-white p-4 shadow-card sm:p-5"
              >
                <h3 className="text-base font-semibold text-neutral-900">
                  {account.provider}
                </h3>
                <p className="mt-2 text-sm text-neutral-700">
                  Number:{" "}
                  <a
                    href={telHref(account.e164)}
                    className="font-semibold text-[var(--color-ll-accent)] hover:underline"
                  >
                    {account.display}
                  </a>
                </p>
              </li>
            ))}
            <li className="rounded-2xl border border-neutral-200/90 bg-white p-4 shadow-card sm:p-5">
              <h3 className="text-base font-semibold text-neutral-900">In person</h3>
              <p className="mt-2 text-sm leading-relaxed text-neutral-700">
                Pay at the Liberia Libra office, {COMPANY_CONTACT.addressLine1},{" "}
                {COMPANY_CONTACT.addressLine2}.
              </p>
            </li>
          </ul>
        </section>

        <section className="mt-10">
          <h2 className="font-[family-name:var(--font-display)] text-xl font-bold text-[#1a1a4b]">
            Published training fees
          </h2>
          <ul className="mt-4 space-y-4">
            {TRAINING_FEES.map((fee) => (
              <li
                key={fee.id}
                className="rounded-2xl border border-neutral-200/90 bg-white p-4 shadow-card sm:p-5"
              >
                <h3 className="text-base font-semibold text-neutral-900">{fee.title}</h3>
                <div className="mt-2 space-y-1 text-sm leading-relaxed text-neutral-700">
                  {fee.cost.split("\n").map((line, i) =>
                    line === "" ? <br key={`${fee.id}-e-${i}`} /> : <p key={`${fee.id}-${i}`}>{line}</p>
                  )}
                </div>
              </li>
            ))}
          </ul>
          <ul className="mt-4 space-y-2 text-sm text-neutral-700">
            {OTHER_FEES.map((fee) => (
              <li key={fee.label}>
                {fee.label}: <strong>{fee.amount}</strong> ({fee.category})
              </li>
            ))}
          </ul>
        </section>

        <section className="mt-10 rounded-2xl border border-neutral-200/90 bg-white p-4 shadow-card sm:p-5">
          <h2 className="text-base font-semibold text-[#1a1a4b]">Pay or confirm details</h2>
          <p className="mt-2 text-sm leading-relaxed text-neutral-700">
            Visit {COMPANY_CONTACT.addressLine1}, {COMPANY_CONTACT.addressLine2} during{" "}
            {COMPANY_CONTACT.hoursDisplay}. Keep your receipt after payment.
          </p>
          <div className="mt-4">
            <ContactPhoneLinks />
          </div>
          <p className="mt-3 text-sm">
            <a
              href={`mailto:${COMPANY_CONTACT.email}?subject=Training%20payment`}
              className="font-semibold text-[var(--color-ll-accent)] hover:underline"
            >
              {COMPANY_CONTACT.email}
            </a>
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <a
              href={whatsappHref(
                PRIMARY_PHONE.whatsapp,
                "Hello, I would like to confirm training payment details."
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center rounded-full bg-[var(--color-ll-accent)] px-5 text-sm font-semibold text-white no-underline hover:brightness-110"
            >
              WhatsApp the office
            </a>
            <Link
              to="/training"
              className="inline-flex min-h-11 items-center rounded-full border border-neutral-300 bg-white px-5 text-sm font-semibold text-[#1a1a4b] no-underline hover:bg-neutral-50"
            >
              Back to training
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
