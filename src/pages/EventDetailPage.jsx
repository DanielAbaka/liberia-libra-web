import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { EventTicketCard } from "../components/EventTicketCard.jsx";
import { PrivacyNote } from "../components/PrivacyNote.jsx";
import {
  formatEventWhen,
  isPublicFreeEvent,
  normalizeTicketStatus,
  ticketVerifyPath,
} from "../data/freeEvents.js";
import { fetchFreeEvent, registerForFreeEvent } from "../lib/eventApi.js";
import {
  PHONE_ERROR,
  PHONE_HINT,
  normalizeLiberiaPhone,
  sanitizePhoneInput,
} from "../lib/phoneNumber.js";
import { NotFoundPage } from "./NotFoundPage.jsx";

const inputClass =
  "mt-1 w-full min-h-11 rounded-xl border border-neutral-200 bg-neutral-50/80 px-3 py-2.5 text-base text-neutral-900 outline-none transition focus:border-[var(--color-ll-accent)] focus:ring-2 focus:ring-[var(--color-ll-accent)]/20 sm:text-sm";
const labelClass = "block text-xs font-medium text-neutral-900 sm:text-sm";

function registerError(code) {
  switch (code) {
    case "closed":
      return "Registration for this event is closed.";
    case "full":
      return "This event is full. Contact the office if you still need a place.";
    case "duplicate":
      return "This email is already registered for this event. Use your ticket number to check approval status.";
    case "not_configured":
      return "Online registration is not connected yet. Please contact the office to reserve a place.";
    case "not_found":
      return "This event is no longer available.";
    case "network":
      return "The registration could not be sent. Please try again.";
    default:
      return "Please check the form and try again.";
  }
}

export function EventDetailPage() {
  const { slug } = useParams();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [missing, setMissing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [ticket, setTicket] = useState(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setMissing(false);
    setEvent(null);
    setTicket(null);
    fetchFreeEvent(slug)
      .then((data) => {
        if (cancelled) return;
        if (!data.ok || !data.found || !data.event) {
          setMissing(true);
          return;
        }
        setEvent(data.event);
      })
      .catch(() => {
        if (!cancelled) setMissing(true);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [slug]);

  if (loading) {
    return (
      <div className="min-h-[50vh] bg-[var(--color-ll-page)] px-3 py-10 sm:px-6 sm:py-16">
        <p className="mx-auto max-w-3xl text-sm text-neutral-600">
          Loading event…
        </p>
      </div>
    );
  }

  if (missing || !isPublicFreeEvent(event)) {
    return <NotFoundPage />;
  }

  const registrationOpen = isPublicFreeEvent(event);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    const form = e.currentTarget;
    const fd = new FormData(form);
    const phone = normalizeLiberiaPhone(fd.get("phone"));
    if (!phone) {
      setError(PHONE_ERROR);
      return;
    }
    setSubmitting(true);
    const result = await registerForFreeEvent({
      eventId: event.id,
      name: String(fd.get("name") || "").trim(),
      email: String(fd.get("email") || "").trim(),
      phone,
      organization: String(fd.get("organization") || "").trim(),
    });
    setSubmitting(false);
    if (result.ok && result.ticket) {
      setTicket(result.ticket);
      form.reset();
      return;
    }
    setError(registerError(result.error));
  }

  return (
    <div className="min-h-[50vh] overflow-x-hidden bg-[var(--color-ll-page)] px-3 py-10 sm:px-6 sm:py-16">
      <div className="mx-auto max-w-3xl">
        <p className="text-sm">
          <Link
            to="/events"
            className="font-semibold text-[var(--color-ll-accent)] hover:underline"
          >
            All free events
          </Link>
        </p>
        <p className="mt-4 text-[0.65rem] font-bold uppercase tracking-wider text-[#5a7a2e] sm:text-xs">
          Libra FREE Event
        </p>
        <h1 className="mt-2 font-[family-name:var(--font-display)] text-2xl font-bold leading-tight text-[#1a1a4b] min-[400px]:text-3xl sm:text-4xl">
          {event.title}
        </h1>
        <p className="mt-3 text-sm text-neutral-600 sm:text-base">
          {formatEventWhen(event)}
        </p>
        <p className="mt-1 text-sm text-neutral-600 sm:text-base">{event.venue}</p>
        <p className="mt-4 text-sm leading-relaxed text-neutral-700 sm:text-base">
          {event.description || event.summary}
        </p>

        {ticket ? (
          normalizeTicketStatus(ticket.status) === "pending" ? (
            <div className="mt-8 rounded-2xl border border-neutral-200/90 bg-white p-5 shadow-card sm:p-6">
              <p className="text-sm font-semibold text-[#1a1a4b]" role="status">
                Registration received. The office will review your application.
              </p>
              <p className="mt-3 text-sm leading-relaxed text-neutral-600">
                Keep this ticket number. If you are selected, we will email
                your ticket number and QR code.
              </p>
              <p className="mt-4 text-sm text-neutral-600">Ticket number</p>
              <p className="mt-1 text-lg font-semibold text-neutral-900">
                {ticket.ticketId}
              </p>
              <Link
                to={ticketVerifyPath(ticket.ticketId)}
                className="mt-5 inline-flex min-h-11 items-center rounded-full bg-[var(--color-ll-accent)] px-5 text-sm font-semibold text-white no-underline hover:brightness-110"
              >
                Check approval and get QR ticket
              </Link>
            </div>
          ) : (
            <div className="mt-8">
              <p className="mb-4 text-sm font-semibold text-emerald-800" role="status">
                You are selected. Keep this QR ticket for entry.
              </p>
              <EventTicketCard ticket={ticket} />
            </div>
          )
        ) : registrationOpen ? (
          <form
            onSubmit={handleSubmit}
            className="mt-8 rounded-2xl border border-neutral-200/90 bg-white p-4 shadow-card sm:p-6"
          >
            <h2 className="text-lg font-semibold text-[#1a1a4b]">
              Register for this free event
            </h2>
            <p className="mt-2 text-sm text-neutral-600">
              Submit your details for review. Selected participants receive an
              email with the ticket number and QR code.
            </p>
            <div className="mt-5 grid gap-4">
              <div>
                <label htmlFor="event-name" className={labelClass}>
                  Full name *
                </label>
                <input
                  id="event-name"
                  name="name"
                  required
                  autoComplete="name"
                  className={inputClass}
                />
              </div>
              <div className="grid gap-4 min-[480px]:grid-cols-2">
                <div>
                  <label htmlFor="event-email" className={labelClass}>
                    Email *
                  </label>
                  <input
                    id="event-email"
                    name="email"
                    type="email"
                    required
                    autoComplete="email"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label htmlFor="event-phone" className={labelClass}>
                    Phone *
                  </label>
                  <input
                    id="event-phone"
                    name="phone"
                    type="tel"
                    inputMode="tel"
                    required
                    autoComplete="tel"
                    placeholder="+231 777 000 031"
                    maxLength={22}
                    onInput={(e) => {
                      e.currentTarget.value = sanitizePhoneInput(e.currentTarget.value);
                    }}
                    className={inputClass}
                  />
                  <p className="mt-1 text-xs text-neutral-500">{PHONE_HINT}</p>
                </div>
              </div>
              <div>
                <label htmlFor="event-organization" className={labelClass}>
                  Organization
                </label>
                <input
                  id="event-organization"
                  name="organization"
                  autoComplete="organization"
                  className={inputClass}
                />
              </div>
            </div>
            {error ? (
              <p className="mt-4 text-sm text-red-600" role="alert">
                {error}
              </p>
            ) : null}
            <button
              type="submit"
              disabled={submitting}
              className="mt-5 inline-flex min-h-11 items-center rounded-xl bg-[var(--color-ll-accent)] px-5 text-sm font-semibold text-white hover:brightness-110 disabled:cursor-wait disabled:opacity-70"
            >
              {submitting ? "Submitting…" : "Submit registration"}
            </button>
            <p className="mt-4 text-sm">
              <Link
                to="/events/verify"
                className="font-semibold text-[var(--color-ll-accent)] hover:underline"
              >
                Already registered? Check approval status
              </Link>
            </p>
            <PrivacyNote>
              We use these details to review your application and, if selected,
              issue a free-event ticket for entrance.
            </PrivacyNote>
          </form>
        ) : (
          <div className="mt-8 rounded-2xl border border-neutral-200/90 bg-white p-5 shadow-card">
            <p className="text-sm font-semibold text-neutral-900">
              Registration for this event is closed.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
