import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import QRCode from "qrcode";
import {
  formatEventDate,
  normalizeTicketStatus,
  ticketVerifyPath,
} from "../data/freeEvents.js";

/**
 * @param {{ ticket: {
 *   ticketId: string,
 *   eventTitle: string,
 *   eventDate?: string,
 *   eventTime?: string,
 *   venue?: string,
 *   holderName: string,
 *   status?: string,
 * } }} props
 */
export function EventTicketCard({ ticket, showVerifyLink = true }) {
  const [qrSrc, setQrSrc] = useState("");
  const verifyPath = ticketVerifyPath(ticket.ticketId);
  const status = normalizeTicketStatus(ticket.status);
  const showQr = status === "valid" || status === "checked_in";
  const statusLabel =
    status === "checked_in"
      ? "Checked in"
      : status === "cancelled"
        ? "Cancelled"
        : status === "pending"
          ? "Waiting for approval"
          : "Approved";

  useEffect(() => {
    let cancelled = false;
    if (!showQr) {
      setQrSrc("");
      return undefined;
    }
    const verifyUrl = `${window.location.origin}${verifyPath}`;
    QRCode.toDataURL(verifyUrl, {
      margin: 1,
      width: 240,
      color: { dark: "#1a1a4b", light: "#ffffff" },
    })
      .then((url) => {
        if (!cancelled) setQrSrc(url);
      })
      .catch(() => {
        if (!cancelled) setQrSrc("");
      });
    return () => {
      cancelled = true;
    };
  }, [showQr, verifyPath]);

  return (
    <article className="rounded-2xl border border-neutral-200/90 bg-white p-4 shadow-card sm:p-6">
      <p className="text-[0.65rem] font-bold uppercase tracking-wider text-[#5a7a2e] sm:text-xs">
        Libra FREE Event ticket
      </p>
      <h2 className="mt-2 font-[family-name:var(--font-display)] text-xl font-bold text-[#1a1a4b] sm:text-2xl">
        {ticket.eventTitle}
      </h2>
      <p className="mt-2 text-sm text-neutral-600">
        {formatEventDate(ticket.eventDate)}
        {ticket.eventTime ? ` · ${ticket.eventTime}` : ""}
      </p>
      {ticket.venue ? (
        <p className="mt-1 text-sm text-neutral-600">{ticket.venue}</p>
      ) : null}

      <dl className="mt-5 grid gap-3 text-sm sm:grid-cols-2">
        <div>
          <dt className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
            Participant
          </dt>
          <dd className="mt-1 font-semibold text-neutral-900">{ticket.holderName}</dd>
        </div>
        <div>
          <dt className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
            Ticket number
          </dt>
          <dd className="mt-1 font-semibold text-neutral-900">{ticket.ticketId}</dd>
        </div>
        <div>
          <dt className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
            Status
          </dt>
          <dd className="mt-1 font-semibold text-neutral-900">{statusLabel}</dd>
        </div>
      </dl>

      {showQr ? (
        <div className="mt-6 flex flex-col items-start gap-3 sm:flex-row sm:items-center">
          {qrSrc ? (
            <img
              src={qrSrc}
              alt={`QR ticket ${ticket.ticketId}`}
              width={180}
              height={180}
              className="h-[180px] w-[180px] rounded-xl border border-neutral-200 bg-white p-2"
            />
          ) : (
            <div className="flex h-[180px] w-[180px] items-center justify-center rounded-xl border border-neutral-200 bg-neutral-50 text-xs text-neutral-500">
              Preparing QR code…
            </div>
          )}
          <p className="max-w-sm text-sm leading-relaxed text-neutral-600">
            Show this QR code at the event entrance. Staff can scan it or enter
            the ticket number on the verification page.
          </p>
        </div>
      ) : (
        <p className="mt-6 text-sm leading-relaxed text-neutral-600">
          This registration is waiting for office approval. A QR ticket appears
          here after you are selected.
        </p>
      )}

      {showVerifyLink ? (
        <p className="mt-5 text-sm">
          <Link
            to={verifyPath}
            className="font-semibold text-[var(--color-ll-accent)] hover:underline"
          >
            Open ticket verification
          </Link>
        </p>
      ) : null}
    </article>
  );
}
