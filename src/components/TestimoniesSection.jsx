import { useState } from "react";
import { TESTIMONIES } from "../data/testimonies.js";

const STUDENT_TESTIMONIES = TESTIMONIES.filter((item) => item.group === "Student");
const PARENT_TESTIMONIES = TESTIMONIES.filter((item) => item.group === "Parent");

export function TestimoniesSection() {
  return (
    <section
      className="mx-auto mt-12 max-w-[1120px] border-t border-neutral-200 pt-12 sm:mt-16 sm:pt-16"
      aria-labelledby="testimonies-heading"
    >
      <p className="text-[0.65rem] font-bold uppercase tracking-wider text-[#5a7a2e] sm:text-xs">
        Voices
      </p>
      <h2
        id="testimonies-heading"
        className="mt-2 font-[family-name:var(--font-display)] text-xl font-bold leading-tight text-[#1a1a4b] min-[400px]:text-2xl sm:text-3xl"
      >
        Testimonies
      </h2>
      <p className="mt-3 max-w-2xl text-sm leading-relaxed text-neutral-600 sm:text-base">
        Students and parents share how Liberia Libra training has supported
        learning, confidence, and family progress.
      </p>

      <div className="mt-8">
        <h3 className="text-sm font-semibold uppercase tracking-wide text-[#1a1a4b] sm:text-base">
          Students
        </h3>
        <ul className="mt-4 grid grid-cols-1 gap-4 min-[480px]:grid-cols-2 min-[480px]:gap-5">
          {STUDENT_TESTIMONIES.map((item) => (
            <TestimonyCard key={item.id} item={item} />
          ))}
        </ul>
      </div>

      <div className="mt-8 sm:mt-10">
        <h3 className="text-sm font-semibold uppercase tracking-wide text-[#1a1a4b] sm:text-base">
          Parents
        </h3>
        <ul className="mt-4 grid grid-cols-1 gap-4 min-[480px]:grid-cols-2 min-[480px]:gap-5 lg:grid-cols-3">
          {PARENT_TESTIMONIES.map((item) => (
            <TestimonyCard key={item.id} item={item} />
          ))}
        </ul>
      </div>
    </section>
  );
}

function TestimonyCard({ item }) {
  return (
    <li className="flex min-w-0">
      <figure className="flex h-full w-full flex-col rounded-xl border border-neutral-200 bg-white p-4 shadow-sm sm:p-5">
        <div className="flex items-center gap-3">
          <TestimonyPhoto item={item} />
          <figcaption className="min-w-0">
            <p className="truncate text-sm font-semibold text-neutral-900 sm:text-base">
              {item.name}
            </p>
            <p className="mt-0.5 text-xs font-medium text-[var(--color-ll-accent)] sm:text-sm">
              {item.role}
            </p>
            <p className="mt-0.5 text-[0.65rem] font-semibold uppercase tracking-wide text-neutral-500">
              {item.group}
            </p>
          </figcaption>
        </div>
        <span
          className="mt-4 font-[family-name:var(--font-display)] text-3xl leading-none text-[var(--color-ll-accent)]"
          aria-hidden
        >
          “
        </span>
        <blockquote className="mt-2 flex-1 text-sm leading-relaxed text-neutral-700 sm:text-base">
          {item.quote}
        </blockquote>
      </figure>
    </li>
  );
}

function TestimonyPhoto({ item }) {
  const [imgError, setImgError] = useState(false);
  const showPhoto = Boolean(item.photo) && !imgError;

  return (
    <div className="h-16 w-16 shrink-0 rounded-full bg-neutral-200 p-[3px] sm:h-[4.5rem] sm:w-[4.5rem]">
      {showPhoto ? (
        <div className="h-full w-full overflow-hidden rounded-full bg-white">
          <img
            src={item.photo}
            alt={item.name}
            className="block h-full w-full object-cover object-center"
            loading="lazy"
            decoding="async"
            onError={() => setImgError(true)}
          />
        </div>
      ) : (
        <div
          className="flex h-full w-full flex-col items-center justify-center rounded-full border border-dashed border-neutral-300 bg-neutral-50 text-neutral-400"
          aria-hidden
        >
          <PersonIcon className="h-6 w-6 sm:h-7 sm:w-7" />
          <span className="mt-0.5 text-[0.55rem] font-semibold uppercase tracking-wide">
            Photo
          </span>
        </div>
      )}
    </div>
  );
}

function PersonIcon({ className = "h-6 w-6" }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <circle cx="12" cy="8" r="3.25" />
      <path d="M5.5 19.25c.7-3.1 3.2-5 6.5-5s5.8 1.9 6.5 5" />
    </svg>
  );
}
