import { Link } from "react-router-dom";
import { FAQS } from "../data/faqs.js";

export function FaqPage() {
  return (
    <div className="min-h-[50vh] overflow-x-hidden bg-[var(--color-ll-page)] px-3 py-10 sm:px-6 sm:py-16">
      <div className="mx-auto max-w-3xl">
        <p className="text-[0.65rem] font-bold uppercase tracking-wider text-[#5a7a2e] sm:text-xs">
          Help
        </p>
        <h1 className="mt-2 font-[family-name:var(--font-display)] text-2xl font-bold leading-tight text-[#1a1a4b] min-[400px]:text-3xl sm:text-4xl">
          Frequently asked questions
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-neutral-600 sm:text-base">
          Answers about location, training, fees, scholarships, payment, and
          certificates. For a personal reply, use Contact or WhatsApp.
        </p>

        <dl className="mt-8 space-y-4">
          {FAQS.map((item) => (
            <div
              key={item.id}
              className="rounded-2xl border border-neutral-200/90 bg-white p-4 shadow-card sm:p-5"
            >
              <dt className="text-base font-semibold text-[#1a1a4b]">{item.question}</dt>
              <dd className="mt-2 text-sm leading-relaxed text-neutral-700 sm:text-base">
                {item.answer}
                {item.link ? (
                  <>
                    {" "}
                    <Link
                      to={item.link.to}
                      className="font-semibold text-[var(--color-ll-accent)] hover:underline"
                    >
                      {item.link.label}
                    </Link>
                  </>
                ) : null}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}
