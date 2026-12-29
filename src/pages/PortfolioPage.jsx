import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { PARTNERS } from "../data/partners.js";
import { PORTFOLIO_WORK } from "../data/portfolioWork.js";
import { INTERNSHIP_PARTNERS } from "../data/internshipPartners.js";
import { safeHttpUrl } from "../lib/safeHttpUrl.js";
import { publicAsset } from "../lib/publicAsset.js";

const FILTERS = ["All", "ICT", "Media", "DTP"];

const EMPTY_COPY = {
  ICT: "ICT case studies will appear here as write-ups are published. See ICT consultancy or contact us to discuss a project.",
  Media: "Media case studies will appear here as write-ups are published. See media consultancy or contact us to discuss coverage.",
  DTP: "Desktop publishing samples will appear here as write-ups are published. See desktop publishing or contact us to discuss a job.",
};

export function PortfolioPage() {
  const [filter, setFilter] = useState("All");

  const publishedWork = useMemo(
    () => [
      ...PORTFOLIO_WORK,
      ...PARTNERS.filter((partner) => !partner.placeholder && partner.name),
    ],
    []
  );

  const visible = useMemo(
    () =>
      filter === "All"
        ? publishedWork
        : publishedWork.filter((item) => item.category === filter),
    [filter, publishedWork]
  );

  return (
    <div className="min-h-[50vh] overflow-x-hidden px-3 py-10 sm:px-6 sm:py-16">
      <div className="mx-auto max-w-[1120px]">
        <h1 className="font-[family-name:var(--font-display)] text-2xl font-bold leading-tight text-[#1a1a4b] min-[400px]:text-3xl sm:text-4xl">
          Portfolio
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-neutral-600 sm:text-base">
          Documented Liberia Libra work across ICT, media, and desktop
          publishing, including the official website, ICT training, and program
          materials. Use the category chips to scan published work.
          Training photos, student stories, and activity updates live on our{" "}
          <Link to="/blog" className="font-semibold text-[var(--color-ll-accent)] hover:underline">
            Blog
          </Link>
          .
        </p>
        <nav
          className="mt-6 flex flex-wrap gap-2 sm:mt-8"
          aria-label="Portfolio categories"
        >
          {FILTERS.map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              className={`min-h-9 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors sm:px-4 sm:text-sm ${
                filter === f
                  ? "border-[var(--color-ll-accent)] bg-[var(--color-ll-accent)] text-white"
                  : "border-neutral-300 bg-white text-neutral-800 hover:border-[var(--color-ll-accent)] hover:text-[var(--color-ll-accent)]"
              }`}
            >
              {f}
            </button>
          ))}
        </nav>

        {visible.length > 0 ? (
          <ul className="mt-6 grid grid-cols-1 gap-4 min-[480px]:grid-cols-2 min-[480px]:gap-5 sm:mt-8 lg:grid-cols-3">
            {visible.map((item) => {
              const safeHref =
                "url" in item && item.url ? safeHttpUrl(item.url) : null;
              return (
                <li
                  key={item.id}
                  className="min-w-0 overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-sm"
                >
                  {item.image ? (
                    <img
                      src={publicAsset(item.image)}
                      alt=""
                      className={`aspect-video w-full bg-neutral-100 ${
                        item.imageFit === "contain" ? "object-contain p-6" : "object-cover"
                      }`}
                    />
                  ) : (
                    <div className="flex aspect-video items-center justify-center bg-gradient-to-br from-neutral-200 to-neutral-300 text-[0.65rem] font-bold uppercase tracking-widest text-neutral-500 min-[400px]:text-xs">
                      {item.category}
                    </div>
                  )}
                  <div className="p-3 sm:p-4">
                    <h2 className="text-sm font-semibold leading-snug text-neutral-900 sm:text-base">
                      {item.name}
                    </h2>
                    <p className="mt-2 text-xs leading-relaxed text-neutral-600 sm:text-sm">
                      {item.role}
                    </p>
                    {safeHref ? (
                      <a
                        href={safeHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-2 inline-flex min-h-10 items-center text-sm font-semibold text-[var(--color-ll-accent)] hover:underline sm:mt-3"
                      >
                        {item.category === "Media" ? "Visit partner" : "View work"}
                      </a>
                    ) : (
                      <Link
                        to="/contact"
                        className="mt-2 inline-flex min-h-10 items-center text-sm font-semibold text-[var(--color-ll-accent)] no-underline hover:underline sm:mt-3"
                      >
                        Discuss similar work
                      </Link>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        ) : (
          <div className="mt-6 rounded-xl border border-neutral-200 bg-white p-5 shadow-sm sm:mt-8 sm:p-6">
            <p className="text-sm leading-relaxed text-neutral-600 sm:text-base">
              {EMPTY_COPY[filter] ??
                "Published project write-ups will appear here. Contact us to discuss ICT, media, or desktop publishing work."}
            </p>
            <div className="mt-4 flex flex-wrap gap-3">
              <Link
                to="/services"
                className="inline-flex min-h-10 items-center text-sm font-semibold text-[var(--color-ll-accent)] no-underline hover:underline"
              >
                View services
              </Link>
              <Link
                to="/contact"
                className="inline-flex min-h-10 items-center text-sm font-semibold text-[var(--color-ll-accent)] no-underline hover:underline"
              >
                Contact us
              </Link>
            </div>
          </div>
        )}

        <section
          className="mt-12 border-t border-neutral-200 pt-10 sm:mt-16 sm:pt-12"
          aria-labelledby="internship-partners-heading"
        >
          <p className="text-[0.65rem] font-bold uppercase tracking-wider text-[var(--color-ll-accent-dim)] sm:text-xs">
            Internship work program
          </p>
          <h2
            id="internship-partners-heading"
            className="mt-2 font-[family-name:var(--font-display)] text-xl font-bold text-[#1a1a4b] sm:text-2xl"
          >
            Internship partners
          </h2>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-neutral-600 sm:text-base">
            Organizations that accept Liberia Libra students for practical internship
            placement and supervised workplace learning.
          </p>
          <ul className="mx-auto mt-8 grid max-w-6xl grid-cols-1 gap-4 min-[480px]:grid-cols-2 min-[480px]:gap-5 lg:grid-cols-3">
            {INTERNSHIP_PARTNERS.map((partner) => {
              const safePartnerHref = partner.url ? safeHttpUrl(partner.url) : null;
              return (
                <li key={partner.id}>
                  {safePartnerHref ? (
                    <a
                      href={safePartnerHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block h-full rounded-xl border border-neutral-200/90 bg-white p-4 shadow-sm transition hover:border-[var(--color-ll-accent)]/35 hover:shadow-card sm:p-5"
                    >
                      <PartnerCardBody partner={partner} showVisitHint />
                    </a>
                  ) : (
                    <div className="h-full rounded-xl border border-neutral-200/90 bg-gradient-to-br from-white to-neutral-50/80 p-4 shadow-sm sm:p-5">
                      <PartnerCardBody partner={partner} />
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      </div>
    </div>
  );
}

function PartnerCardBody({ partner, showVisitHint = false }) {
  if (partner.placeholder) {
    return (
      <>
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border border-dashed border-neutral-300 bg-white text-lg font-light text-neutral-400">
          +
        </div>
        <p className="mt-4 text-sm font-medium text-neutral-400">Organization name</p>
        <p className="mt-2 flex-1 text-xs leading-relaxed text-neutral-400">
          Add the client and what you delivered—live media, training, DTP, or other
          paid or volunteer work.
        </p>
      </>
    );
  }

  return (
    <>
      <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-[var(--color-ll-footer)]/8 text-xs font-bold uppercase tracking-wide text-[#1a1a4b] ring-1 ring-[#1a1a4b]/10">
        {(partner.name.match(/\b[a-zA-Z]/g) ?? ["P"]).slice(0, 2).join("").toUpperCase()}
      </div>
      <h3 className="mt-4 text-sm font-semibold leading-snug text-neutral-900 sm:text-base">
        {partner.name}
      </h3>
      <p className="mt-2 text-xs leading-relaxed text-neutral-600 sm:text-sm">
        {partner.role}
      </p>
      {showVisitHint ? (
        <span className="mt-3 inline-block text-xs font-semibold text-[var(--color-ll-accent)]">
          Visit partner →
        </span>
      ) : null}
    </>
  );
}
