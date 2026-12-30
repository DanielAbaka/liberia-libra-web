import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { eventPath, formatEventWhen } from "../data/freeEvents.js";
import { fetchFreeEvents } from "../lib/eventApi.js";

export function EventsPage() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    fetchFreeEvents()
      .then((data) => {
        if (cancelled) return;
        if (!data.ok) {
          setError("The free events could not be loaded just now.");
          setEvents([]);
          return;
        }
        setEvents(Array.isArray(data.events) ? data.events : []);
      })
      .catch(() => {
        if (!cancelled) {
          setError("The free events could not be loaded just now.");
          setEvents([]);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="min-h-[50vh] overflow-x-hidden bg-[var(--color-ll-page)] px-3 py-10 sm:px-6 sm:py-16">
      <div className="mx-auto max-w-[1120px]">
        <p className="text-[0.65rem] font-bold uppercase tracking-wider text-[#5a7a2e] sm:text-xs">
          Community
        </p>
        <h1 className="mt-2 font-[family-name:var(--font-display)] text-2xl font-bold leading-tight text-[#1a1a4b] min-[400px]:text-3xl sm:text-4xl">
          Libra FREE Event
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-neutral-600 sm:text-base">
          Upcoming free Liberia Libra events are listed here. Register online.
          Selected participants receive a QR ticket for the entrance.
        </p>
        <p className="mt-4">
          <Link
            to="/events/verify"
            className="inline-flex min-h-11 items-center rounded-full border border-neutral-300 bg-white px-5 text-sm font-semibold text-[#1a1a4b] no-underline hover:bg-neutral-50"
          >
            Verify a QR ticket
          </Link>
        </p>

        {loading ? (
          <p className="mt-8 text-sm text-neutral-600">Loading free events…</p>
        ) : null}

        {error ? (
          <p className="mt-8 text-sm text-red-600" role="alert">
            {error}
          </p>
        ) : null}

        {!loading && !error && events.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-neutral-200/90 bg-white p-5 shadow-card sm:p-6">
            <h2 className="text-lg font-semibold text-[#1a1a4b]">
              No upcoming free event is published yet
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-neutral-600">
              When the next Libra FREE Event is announced, it will appear on
              this page with a registration form. You can also contact the
              office for the next free session.
            </p>
            <Link
              to="/contact"
              className="mt-5 inline-flex min-h-11 items-center rounded-full bg-[var(--color-ll-accent)] px-5 text-sm font-semibold text-white no-underline hover:brightness-110"
            >
              Contact the office
            </Link>
          </div>
        ) : null}

        {!loading && events.length > 0 ? (
          <ul className="mt-8 grid grid-cols-1 gap-4 min-[480px]:grid-cols-2">
            {events.map((event) => (
              <li
                key={event.id}
                className="flex min-w-0 flex-col rounded-2xl border border-neutral-200/90 bg-white p-5 shadow-card sm:p-6"
              >
                <p className="text-[0.65rem] font-bold uppercase tracking-wider text-[#5a7a2e]">
                  Free event
                </p>
                <h2 className="mt-2 font-[family-name:var(--font-display)] text-xl font-bold text-[#1a1a4b]">
                  {event.title}
                </h2>
                <p className="mt-2 text-sm text-neutral-600">
                  {formatEventWhen(event)}
                </p>
                <p className="mt-1 text-sm text-neutral-600">{event.venue}</p>
                <p className="mt-3 flex-1 text-sm leading-relaxed text-neutral-600">
                  {event.summary}
                </p>
                <Link
                  to={eventPath(event)}
                  className="mt-5 inline-flex min-h-11 items-center text-sm font-semibold text-[var(--color-ll-accent)] no-underline hover:underline"
                >
                  Register free →
                </Link>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </div>
  );
}
