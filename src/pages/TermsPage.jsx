import { Link } from "react-router-dom";
import { COMPANY_CONTACT } from "../data/companyContact.js";
import {
  ENROLLMENT_PERIOD,
  ENROLLMENT_REQUIREMENTS,
  PROGRAM_EXPECTATIONS,
} from "../data/informationSheet.js";
import { NEXT_COHORT_START_NOTE } from "../data/trainingMilestones.js";

export function TermsPage() {
  return (
    <div className="min-h-[50vh] overflow-x-hidden bg-[var(--color-ll-page)] px-3 py-10 sm:px-6 sm:py-16">
      <article className="mx-auto max-w-3xl">
        <p className="text-[0.65rem] font-bold uppercase tracking-wider text-[var(--color-ll-accent-dim)] sm:text-xs">
          Legal
        </p>
        <h1 className="mt-2 font-[family-name:var(--font-display)] text-2xl font-bold leading-tight text-[#1a1a4b] min-[400px]:text-3xl sm:text-4xl">
          Enrollment terms
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-neutral-600 sm:text-base">
          These terms explain how training interest, fees, scholarships, and
          certificates work at {COMPANY_CONTACT.legalName}.
        </p>
        <p className="mt-2 text-xs text-neutral-500">Last updated: 26 December 2026</p>

        <section className="mt-8 space-y-3">
          <h2 className="text-lg font-semibold text-[#1a1a4b]">Pre-enrollment</h2>
          <p className="text-sm leading-relaxed text-neutral-700 sm:text-base">
            Apply online or visit the Libra office. Pre-enrollment tells us how
            to reach you. The Admission team confirms by email or phone within
            24 hours. {ENROLLMENT_PERIOD} {NEXT_COHORT_START_NOTE}
          </p>
        </section>

        <section className="mt-8 space-y-3">
          <h2 className="text-lg font-semibold text-[#1a1a4b]">Requirements</h2>
          <ul className="list-disc space-y-2 pl-5 text-sm leading-relaxed text-neutral-700 sm:text-base">
            {ENROLLMENT_REQUIREMENTS.map((item) => (
              <li key={item.program}>
                {item.program}: {item.minimum}
              </li>
            ))}
          </ul>
        </section>

        <section className="mt-8 space-y-3">
          <h2 className="text-lg font-semibold text-[#1a1a4b]">Fees</h2>
          <p className="text-sm leading-relaxed text-neutral-700 sm:text-base">
            Published fees are listed on the Training and How to pay pages.
            Registration is US$25. The first installment is 50% of course fees
            to start. Graduation and other activities are US$65. Payment is
            required before classes begin.
          </p>
        </section>

        <section className="mt-8 space-y-3">
          <h2 className="text-lg font-semibold text-[#1a1a4b]">Program expectations</h2>
          <ul className="list-disc space-y-2 pl-5 text-sm leading-relaxed text-neutral-700 sm:text-base">
            {PROGRAM_EXPECTATIONS.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>

        <section className="mt-8 space-y-3">
          <h2 className="text-lg font-semibold text-[#1a1a4b]">Scholarships</h2>
          <p className="text-sm leading-relaxed text-neutral-700 sm:text-base">
            A scholarship application is separate from training pre-enrollment.
            Submitting an application does not guarantee an award. Awards, when
            offered, help cover training fees and materials for eligible learners.
          </p>
        </section>

        <section className="mt-8 space-y-3">
          <h2 className="text-lg font-semibold text-[#1a1a4b]">Attendance and completion</h2>
          <p className="text-sm leading-relaxed text-neutral-700 sm:text-base">
            ICT and Professional programs run for 16 weeks / 32 sessions.
            Vocational programs run for 16 weeks / 48 sessions. Certificates are
            issued when a learner meets assessment and certification requirements.
          </p>
        </section>

        <section className="mt-8 space-y-3">
          <h2 className="text-lg font-semibold text-[#1a1a4b]">Changes, refunds, and questions</h2>
          <p className="text-sm leading-relaxed text-neutral-700 sm:text-base">
            {NEXT_COHORT_START_NOTE} Materials and any refund request are
            confirmed by the office. Email{" "}
            <a
              href={`mailto:${COMPANY_CONTACT.email}?subject=Enrollment%20terms`}
              className="font-semibold text-[var(--color-ll-accent)] hover:underline"
            >
              {COMPANY_CONTACT.email}
            </a>{" "}
            or call {COMPANY_CONTACT.phoneDisplay}. Personal information submitted
            through this website is handled as described in the{" "}
            <Link
              to="/privacy"
              className="font-semibold text-[var(--color-ll-accent)] hover:underline"
            >
              privacy notice
            </Link>
            .
          </p>
        </section>

        <p className="mt-10 flex flex-wrap gap-4 text-sm">
          <Link
            to="/training"
            className="font-semibold text-[var(--color-ll-accent)] hover:underline"
          >
            Back to training
          </Link>
          <Link
            to="/pay"
            className="font-semibold text-[var(--color-ll-accent)] hover:underline"
          >
            How to pay
          </Link>
        </p>
      </article>
    </div>
  );
}
