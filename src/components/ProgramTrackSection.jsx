import { useCallback, useEffect, useState } from "react";
import { PROGRAM_TRACK_COHORTS } from "../data/programTrackCohorts.js";

export function ProgramTrackSection() {
  const [lightbox, setLightbox] = useState(null);

  const closeLightbox = useCallback(() => setLightbox(null), []);

  const goNext = useCallback(() => {
    if (!lightbox || PROGRAM_TRACK_COHORTS.length <= 1) return;
    const i = PROGRAM_TRACK_COHORTS.findIndex((item) => item.id === lightbox.id);
    if (i < 0) return;
    setLightbox(PROGRAM_TRACK_COHORTS[(i + 1) % PROGRAM_TRACK_COHORTS.length]);
  }, [lightbox]);

  const goPrev = useCallback(() => {
    if (!lightbox || PROGRAM_TRACK_COHORTS.length <= 1) return;
    const i = PROGRAM_TRACK_COHORTS.findIndex((item) => item.id === lightbox.id);
    if (i < 0) return;
    setLightbox(
      PROGRAM_TRACK_COHORTS[
        (i - 1 + PROGRAM_TRACK_COHORTS.length) % PROGRAM_TRACK_COHORTS.length
      ]
    );
  }, [lightbox]);

  useEffect(() => {
    if (!lightbox) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        goPrev();
      }
      if (e.key === "ArrowRight") {
        e.preventDefault();
        goNext();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightbox, closeLightbox, goPrev, goNext]);

  const lightboxIndex = lightbox
    ? PROGRAM_TRACK_COHORTS.findIndex((item) => item.id === lightbox.id)
    : -1;

  return (
    <>
      <section
        className="mx-auto mt-12 max-w-[1120px] border-t border-neutral-200 pt-12 sm:mt-16 sm:pt-16"
        aria-labelledby="program-track-heading"
      >
        <p className="text-[0.65rem] font-bold uppercase tracking-wider text-[#5a7a2e] sm:text-xs">
          Training cohorts
        </p>
        <h2
          id="program-track-heading"
          className="mt-2 font-[family-name:var(--font-display)] text-xl font-bold leading-tight text-[#1a1a4b] min-[400px]:text-2xl sm:text-3xl"
        >
          Program track
        </h2>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-neutral-600 sm:text-base">
          Cohort photos from Liberia Libra training, arranged in order from
          Cohort 1 through Cohort 6. Select a photo to view it larger.
        </p>
        <ol className="mt-8 grid grid-cols-1 gap-4 min-[480px]:grid-cols-2 min-[480px]:gap-5 lg:grid-cols-3">
          {PROGRAM_TRACK_COHORTS.map((item) => (
            <li key={item.id} className="min-w-0">
              <button
                type="button"
                onClick={() => setLightbox(item)}
                className="group w-full text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-ll-accent)]"
              >
                <article className="overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-sm ring-1 ring-black/5 transition group-hover:border-[var(--color-ll-accent)]/40 group-hover:shadow-md">
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-neutral-100">
                    <img
                      src={item.src}
                      alt={item.alt}
                      className={`h-full w-full ${item.objectClass} transition duration-300 group-hover:scale-[1.02]`}
                      loading="lazy"
                      decoding="async"
                    />
                    <span className="absolute left-3 top-3 rounded-full bg-[#1a1a4b]/90 px-2.5 py-1 text-[0.65rem] font-bold uppercase tracking-wide text-white shadow-sm">
                      Cohort {item.cohort}
                    </span>
                  </div>
                  <div className="border-t border-neutral-100 px-3 py-3 sm:px-4 sm:py-3.5">
                    <p className="text-[0.65rem] font-semibold uppercase tracking-wide text-[var(--color-ll-accent)]">
                      Program track
                    </p>
                    <h3 className="mt-1 text-sm font-semibold leading-snug text-neutral-900 sm:text-base">
                      Cohort {item.cohort}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-neutral-600 sm:text-sm">
                      {item.caption}
                    </p>
                  </div>
                </article>
              </button>
            </li>
          ))}
        </ol>
      </section>

      {lightbox ? (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label={`Cohort ${lightbox.cohort} photo`}
          onClick={closeLightbox}
        >
          <button
            type="button"
            className="absolute right-3 top-3 z-[72] rounded-full bg-white/10 px-3 py-1.5 text-sm font-semibold text-white hover:bg-white/20 min-[480px]:right-6 min-[480px]:top-6"
            onClick={closeLightbox}
          >
            Close
          </button>

          {PROGRAM_TRACK_COHORTS.length > 1 ? (
            <>
              <button
                type="button"
                className="absolute left-1 top-1/2 z-[72] flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/30 bg-black/40 text-white backdrop-blur-sm transition hover:bg-black/60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white min-[480px]:left-4 min-[480px]:h-12 min-[480px]:w-12"
                aria-label="Previous cohort photo"
                onClick={(e) => {
                  e.stopPropagation();
                  goPrev();
                }}
              >
                <ChevronIcon className="h-6 w-6 rotate-180" />
              </button>
              <button
                type="button"
                className="absolute right-1 top-1/2 z-[72] flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/30 bg-black/40 text-white backdrop-blur-sm transition hover:bg-black/60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white min-[480px]:right-4 min-[480px]:h-12 min-[480px]:w-12"
                aria-label="Next cohort photo"
                onClick={(e) => {
                  e.stopPropagation();
                  goNext();
                }}
              >
                <ChevronIcon className="h-6 w-6" />
              </button>
            </>
          ) : null}

          <div
            className="relative max-h-[90vh] max-w-[min(100%,960px)] overflow-auto rounded-xl bg-white p-2 shadow-2xl min-[480px]:p-3"
            onClick={(e) => e.stopPropagation()}
          >
            {lightboxIndex >= 0 ? (
              <p className="mb-2 text-center text-xs text-neutral-500">
                {lightboxIndex + 1} / {PROGRAM_TRACK_COHORTS.length}
              </p>
            ) : null}
            <img
              src={lightbox.src}
              alt={lightbox.alt}
              className="max-h-[min(75vh,720px)] w-full rounded-lg object-contain"
            />
            <p className="mt-2 px-1 text-center text-sm font-medium text-neutral-900 sm:mt-3">
              Cohort {lightbox.cohort}
            </p>
            <p className="pb-1 text-center text-xs text-neutral-500">{lightbox.caption}</p>
          </div>
        </div>
      ) : null}
    </>
  );
}

function ChevronIcon({ className = "h-6 w-6" }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M9 18l6-6-6-6" />
    </svg>
  );
}
