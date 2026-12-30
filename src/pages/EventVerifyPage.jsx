import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { EventTicketCard } from "../components/EventTicketCard.jsx";
import { normalizeTicketId, normalizeTicketStatus } from "../data/freeEvents.js";
import {
  checkInFreeEventTicket,
  lookupFreeEventTicket,
} from "../lib/eventApi.js";

export function EventVerifyPage() {
  const [params, setParams] = useSearchParams();
  const [query, setQuery] = useState(params.get("ticket") || "");
  const [checking, setChecking] = useState(false);
  const [result, setResult] = useState(null);
  const [attendanceCode, setAttendanceCode] = useState("");
  const [attendanceError, setAttendanceError] = useState("");
  const [scanError, setScanError] = useState("");
  const [scanning, setScanning] = useState(false);
  const videoRef = useRef(null);
  const streamRef = useRef(null);

  async function verifyTicket(raw) {
    const ticketId = normalizeTicketId(raw);
    if (!ticketId) {
      setResult({ type: "empty" });
      return;
    }
    setChecking(true);
    setResult(null);
    setAttendanceError("");
    try {
      const data = await lookupFreeEventTicket(ticketId);
      if (!data.ok) {
        setResult({
          type: data.error === "not_configured" ? "not_configured" : "error",
          ticketId,
        });
        return;
      }
      if (data.found && data.ticket) {
        setResult({ type: "found", ticket: data.ticket });
        return;
      }
      setResult({ type: "not_found", ticketId });
    } catch {
      setResult({ type: "error", ticketId });
    } finally {
      setChecking(false);
    }
  }

  useEffect(() => {
    const ticket = params.get("ticket");
    if (ticket) {
      setQuery(ticket);
      verifyTicket(ticket);
    }
    // The first QR landing should check the ticket in the URL.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    return () => stopScan();
  }, []);

  function stopScan() {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    setScanning(false);
  }

  async function startScan() {
    setScanError("");
    if (!navigator.mediaDevices?.getUserMedia) {
      setScanError("This browser cannot open the camera. Enter the ticket number instead.");
      return;
    }
    if (!("BarcodeDetector" in window)) {
      setScanError("This browser cannot scan QR codes. Enter the ticket number instead.");
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
      });
      streamRef.current = stream;
      setScanning(true);
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      const detector = new window.BarcodeDetector({ formats: ["qr_code"] });
      const tick = async () => {
        if (!streamRef.current || !videoRef.current) return;
        try {
          const codes = await detector.detect(videoRef.current);
          const value = codes[0]?.rawValue || "";
          const ticketId = ticketFromScan(value);
          if (ticketId) {
            stopScan();
            setQuery(ticketId);
            setParams({ ticket: ticketId });
            await verifyTicket(ticketId);
            return;
          }
        } catch {
          // Keep scanning until a code is found or the camera is closed.
        }
        if (streamRef.current) window.requestAnimationFrame(tick);
      };
      window.requestAnimationFrame(tick);
    } catch {
      setScanError("The camera could not be opened. Enter the ticket number instead.");
      stopScan();
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const ticketId = normalizeTicketId(query);
    setParams(ticketId ? { ticket: ticketId } : {});
    await verifyTicket(query);
  }

  async function handleCheckIn() {
    if (!result?.ticket?.ticketId) return;
    if (!attendanceCode.trim()) {
      setAttendanceError("Enter the attendance officer code for this event.");
      return;
    }
    setChecking(true);
    setAttendanceError("");
    try {
      const data = await checkInFreeEventTicket({
        ticket: result.ticket.ticketId,
        attendanceCode: attendanceCode.trim(),
      });
      if (data.ok && data.found && data.ticket) {
        setResult({
          type: "found",
          ticket: data.ticket,
          alreadyUsed: Boolean(data.alreadyUsed),
        });
        return;
      }
      if (data.error === "forbidden") {
        setAttendanceError("The attendance code is missing or incorrect.");
        return;
      }
      if (data.error === "not_configured") {
        setAttendanceError("This event does not have an attendance code yet.");
        return;
      }
      setAttendanceError("Attendance could not be marked just now. Please try again.");
    } catch {
      setAttendanceError("Attendance could not be marked just now. Please try again.");
    } finally {
      setChecking(false);
    }
  }

  return (
    <div className="min-h-[50vh] overflow-x-hidden bg-[var(--color-ll-page)] px-3 py-10 sm:px-6 sm:py-16">
      <div className="mx-auto max-w-3xl">
        <p className="text-[0.65rem] font-bold uppercase tracking-wider text-[#5a7a2e] sm:text-xs">
          Libra FREE Event
        </p>
        <h1 className="mt-2 font-[family-name:var(--font-display)] text-2xl font-bold leading-tight text-[#1a1a4b] min-[400px]:text-3xl sm:text-4xl">
          QR ticket verification
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-neutral-600 sm:text-base">
          Scan a participant QR code or enter the ticket number to check
          approval. The attendance officer then enters the event code to mark
          entry. A ticket can be used only once.
        </p>

        <form
          onSubmit={handleSubmit}
          className="mt-8 rounded-2xl border border-neutral-200/90 bg-white p-4 shadow-card sm:p-6"
        >
          <label htmlFor="ticket-id" className="text-sm font-semibold text-neutral-900">
            Ticket number
          </label>
          <input
            id="ticket-id"
            name="ticketId"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            autoComplete="off"
            placeholder="LLFE-XXXXXXXX"
            className="mt-2 w-full rounded-xl border border-neutral-200 bg-neutral-50/80 px-3 py-2.5 text-base text-neutral-900 outline-none transition focus:border-[var(--color-ll-accent)] focus:ring-2 focus:ring-[var(--color-ll-accent)]/20 sm:text-sm"
          />
          <div className="mt-4 flex flex-wrap gap-3">
            <button
              type="submit"
              disabled={checking}
              className="inline-flex min-h-11 items-center rounded-xl bg-[var(--color-ll-accent)] px-5 text-sm font-semibold text-white hover:brightness-110 disabled:cursor-wait disabled:opacity-70"
            >
              {checking ? "Checking…" : "Verify ticket"}
            </button>
            {scanning ? (
              <button
                type="button"
                onClick={stopScan}
                className="inline-flex min-h-11 items-center rounded-xl border border-neutral-300 bg-white px-5 text-sm font-semibold text-[#1a1a4b] hover:bg-neutral-50"
              >
                Close camera
              </button>
            ) : (
              <button
                type="button"
                onClick={startScan}
                className="inline-flex min-h-11 items-center rounded-xl border border-neutral-300 bg-white px-5 text-sm font-semibold text-[#1a1a4b] hover:bg-neutral-50"
              >
                Scan QR code
              </button>
            )}
          </div>
          {scanError ? (
            <p className="mt-3 text-sm text-neutral-600" role="status">
              {scanError}
            </p>
          ) : null}
          {scanning ? (
            <video
              ref={videoRef}
              className="mt-4 w-full max-w-md rounded-xl bg-black"
              muted
              playsInline
            />
          ) : null}
        </form>

        {result?.type === "empty" ? (
          <p className="mt-4 text-sm text-red-600" role="alert">
            Enter the ticket number printed under the QR code.
          </p>
        ) : null}

        {result?.type === "found" ? (
          <div className="mt-4" role="status">
            <p
              className={`mb-4 text-sm font-semibold ${
                normalizeTicketStatus(result.ticket.status) === "pending"
                  ? "text-[#1a1a4b]"
                  : "text-emerald-800"
              }`}
            >
              {normalizeTicketStatus(result.ticket.status) === "pending"
                ? "This registration is waiting for office approval. A QR ticket is issued after selection."
                : normalizeTicketStatus(result.ticket.status) === "checked_in"
                  ? result.alreadyUsed
                    ? "This ticket has already been used at the entrance."
                    : "Attendance marked. This ticket is checked in."
                  : "This ticket is approved and valid for entry."}
            </p>
            <EventTicketCard ticket={result.ticket} showVerifyLink={false} />
            {normalizeTicketStatus(result.ticket.status) === "valid" ? (
              <div className="mt-4 rounded-2xl border border-neutral-200/90 bg-white p-4 shadow-card">
                <label htmlFor="attendance-code" className="text-sm font-semibold text-neutral-900">
                  Attendance officer code
                </label>
                <p className="mt-1 text-sm text-neutral-600">
                  Enter the single code for this event to mark attendance.
                </p>
                <input
                  id="attendance-code"
                  type="password"
                  value={attendanceCode}
                  onChange={(e) => setAttendanceCode(e.target.value)}
                  autoComplete="off"
                  className="mt-2 w-full rounded-xl border border-neutral-200 bg-neutral-50/80 px-3 py-2.5 text-sm text-neutral-900 outline-none"
                />
                {attendanceError ? (
                  <p className="mt-3 text-sm text-red-600" role="alert">
                    {attendanceError}
                  </p>
                ) : null}
                <button
                  type="button"
                  onClick={handleCheckIn}
                  disabled={checking}
                  className="mt-4 inline-flex min-h-11 items-center rounded-xl bg-[#1a1a4b] px-5 text-sm font-semibold text-white hover:brightness-110 disabled:opacity-70"
                >
                  {checking ? "Marking attendance…" : "Mark attendance"}
                </button>
              </div>
            ) : null}
          </div>
        ) : null}

        {result?.type === "not_found" ? (
          <div className="mt-4 rounded-2xl border border-neutral-200 bg-white p-4 shadow-card" role="status">
            <p className="text-sm font-semibold text-neutral-900">
              No valid ticket for {result.ticketId}
            </p>
            <p className="mt-2 text-sm text-neutral-700">
              Check the ticket number. A QR ticket is issued only after the
              office approves the registration.
            </p>
          </div>
        ) : null}

        {result?.type === "not_configured" ? (
          <div className="mt-4 rounded-2xl border border-neutral-200 bg-white p-4 shadow-card" role="alert">
            <p className="text-sm font-semibold text-neutral-900">
              Ticket verification is not connected yet.
            </p>
          </div>
        ) : null}

        {result?.type === "error" ? (
          <p className="mt-4 text-sm text-red-600" role="alert">
            The ticket could not be checked just now. Please try again.
          </p>
        ) : null}

        <p className="mt-8 text-sm">
          <Link
            to="/events"
            className="font-semibold text-[var(--color-ll-accent)] hover:underline"
          >
            Back to free events
          </Link>
        </p>
      </div>
    </div>
  );
}

function ticketFromScan(value) {
  const raw = String(value || "").trim();
  if (!raw) return "";
  try {
    const url = new URL(raw);
    return normalizeTicketId(url.searchParams.get("ticket") || "");
  } catch {
    return normalizeTicketId(raw);
  }
}
