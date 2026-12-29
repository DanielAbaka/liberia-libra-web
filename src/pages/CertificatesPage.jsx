import { useState } from "react";
import { Link } from "react-router-dom";
import { COMPANY_CONTACT, PRIMARY_PHONE } from "../data/companyContact.js";
import { normalizeCertificateId } from "../data/certificates.js";
import { lookupCertificate } from "../lib/lookupCertificate.js";
import { whatsappHref } from "../lib/contactLinks.js";

export function CertificatesPage() {
  const [query, setQuery] = useState("");
  const [result, setResult] = useState(null);
  const [checking, setChecking] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    const id = normalizeCertificateId(query);
    if (!id) {
      setResult({ type: "empty" });
      return;
    }

    setChecking(true);
    setResult(null);
    try {
      const data = await lookupCertificate(id);
      if (!data.ok) {
        setResult({ type: "error", id });
        return;
      }
      if (data.found && data.record) {
        setResult({ type: "found", record: data.record });
        return;
      }
      setResult({ type: "not_found", id, published: Boolean(data.published) });
    } catch {
      setResult({ type: "error", id });
    } finally {
      setChecking(false);
    }
  }

  const contactText = result?.id
    ? `Hello, please verify Liberia Libra certificate ${result.id}.`
    : "Hello, please verify a Liberia Libra certificate.";

  return (
    <div className="min-h-[50vh] overflow-x-hidden bg-[var(--color-ll-page)] px-3 py-10 sm:px-6 sm:py-16">
      <div className="mx-auto max-w-3xl">
        <p className="text-[0.65rem] font-bold uppercase tracking-wider text-[#5a7a2e] sm:text-xs">
          Graduates
        </p>
        <h1 className="mt-2 font-[family-name:var(--font-display)] text-2xl font-bold leading-tight text-[#1a1a4b] min-[400px]:text-3xl sm:text-4xl">
          Certificate check
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-neutral-600 sm:text-base">
          Employers and graduates can check a Liberia Libra certificate number.
          If the public register does not show a match, the office can confirm
          the record.
        </p>

        <form
          onSubmit={handleSubmit}
          className="mt-8 rounded-2xl border border-neutral-200/90 bg-white p-4 shadow-card sm:p-6"
        >
          <label htmlFor="certificate-id" className="text-sm font-semibold text-neutral-900">
            Certificate number
          </label>
          <input
            id="certificate-id"
            name="certificateId"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            autoComplete="off"
            className="mt-2 w-full rounded-xl border border-neutral-200 bg-neutral-50/80 px-3 py-2.5 text-base text-neutral-900 outline-none transition focus:border-[var(--color-ll-accent)] focus:ring-2 focus:ring-[var(--color-ll-accent)]/20 sm:text-sm"
          />
          <button
            type="submit"
            disabled={checking}
            className="mt-4 inline-flex min-h-11 items-center rounded-xl bg-[var(--color-ll-accent)] px-5 text-sm font-semibold text-white hover:brightness-110 disabled:cursor-wait disabled:opacity-70"
          >
            {checking ? "Checking…" : "Check certificate"}
          </button>
        </form>

        {result?.type === "empty" ? (
          <p className="mt-4 text-sm text-red-600" role="alert">
            Enter the certificate number printed on the certificate.
          </p>
        ) : null}

        {result?.type === "found" ? (
          <div
            className="mt-4 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 sm:p-5"
            role="status"
          >
            <p className="text-sm font-semibold text-emerald-900">Certificate found</p>
            <p className="mt-2 text-sm text-emerald-900">
              {result.record.holderName} · {result.record.program}
              {result.record.cohort ? ` · ${result.record.cohort}` : ""}
              {result.record.issuedOn ? ` · Issued ${result.record.issuedOn}` : ""}
            </p>
          </div>
        ) : null}

        {result?.type === "not_found" ? (
          <div
            className="mt-4 rounded-2xl border border-neutral-200 bg-white p-4 shadow-card sm:p-5"
            role="status"
          >
            <p className="text-sm font-semibold text-neutral-900">
              No public record for {result.id}
            </p>
            <p className="mt-2 text-sm leading-relaxed text-neutral-700">
              {result.published
                ? "This number is not on the public register. Contact the office with the graduate’s name, program, cohort, and certificate number."
                : "The public certificate register is not published yet. Contact the office with the graduate’s name, program, cohort, and certificate number."}
            </p>
            <ContactOfficeActions contactText={contactText} resultId={result.id} />
          </div>
        ) : null}

        {result?.type === "error" ? (
          <div
            className="mt-4 rounded-2xl border border-neutral-200 bg-white p-4 shadow-card sm:p-5"
            role="alert"
          >
            <p className="text-sm font-semibold text-neutral-900">
              The certificate register could not be checked just now.
            </p>
            <p className="mt-2 text-sm leading-relaxed text-neutral-700">
              Contact the office with the graduate’s name, program, cohort, and
              certificate number.
            </p>
            <ContactOfficeActions contactText={contactText} resultId={result.id} />
          </div>
        ) : null}

        <p className="mt-8 text-sm">
          <Link
            to="/faq"
            className="font-semibold text-[var(--color-ll-accent)] hover:underline"
          >
            Back to FAQ
          </Link>
        </p>
      </div>
    </div>
  );
}

function ContactOfficeActions({ contactText, resultId }) {
  return (
    <div className="mt-4 flex flex-wrap gap-3">
      <a
        href={whatsappHref(PRIMARY_PHONE.whatsapp, contactText)}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex min-h-11 items-center rounded-full bg-[var(--color-ll-accent)] px-5 text-sm font-semibold text-white no-underline hover:brightness-110"
      >
        Ask on WhatsApp
      </a>
      <a
        href={`mailto:${COMPANY_CONTACT.email}?subject=${encodeURIComponent(
          `Certificate verification ${resultId}`
        )}&body=${encodeURIComponent(contactText)}`}
        className="inline-flex min-h-11 items-center rounded-full border border-neutral-300 bg-white px-5 text-sm font-semibold text-[#1a1a4b] no-underline hover:bg-neutral-50"
      >
        Email the office
      </a>
    </div>
  );
}
