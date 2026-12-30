/**
 * Local fallback Libra FREE events.
 * When GOOGLE_EVENTS_WEBAPP_URL is set, the website reads events from the
 * office Google Sheet instead of this file.
 *
 * @typedef {{
 *   id: string,
 *   slug: string,
 *   title: string,
 *   summary: string,
 *   description: string,
 *   date: string,
 *   time?: string,
 *   venue: string,
 *   capacity?: number,
 *   status?: "open" | "closed" | "cancelled",
 * }} FreeEvent
 *
 * @type {FreeEvent[]}
 */
export const FREE_EVENTS = [
  {
    id: "digital-skills-open-day",
    slug: "digital-skills-open-day",
    title: "Digital Skills Open Day",
    summary: "A free community session on essential digital skills.",
    description: "Participants learn practical computer and internet skills.",
    date: "2027-02-14",
    time: "10:00",
    venue: "Liberia Libra office, Caldwell Road, Monrovia",
    capacity: 40,
    status: "open",
  },
];

/**
 * @param {string} raw
 * @returns {string}
 */
export function normalizeEventId(raw) {
  return String(raw || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/**
 * @param {string} raw
 * @returns {string}
 */
export function normalizeTicketId(raw) {
  return String(raw || "")
    .trim()
    .toUpperCase()
    .replace(/\s+/g, "");
}

/**
 * @param {FreeEvent} event
 * @param {Date} [now]
 */
export function isEventUpcoming(event, now = new Date()) {
  if (!event?.date) return true;
  const end = new Date(`${event.date}T23:59:59`);
  return !Number.isNaN(end.getTime()) && end >= now;
}

/**
 * Public pages list only open upcoming events.
 * Closed or cancelled rows stay on the Google Sheet and leave the website.
 *
 * @param {FreeEvent | null | undefined} event
 * @param {Date} [now]
 */
export function isPublicFreeEvent(event, now = new Date()) {
  return Boolean(event) && (event.status || "open") === "open" && isEventUpcoming(event, now);
}

/**
 * @param {Date} [now]
 * @returns {FreeEvent[]}
 */
export function listUpcomingFreeEvents(now = new Date()) {
  return FREE_EVENTS.filter((event) => isPublicFreeEvent(event, now)).sort((a, b) =>
    String(a.date).localeCompare(String(b.date))
  );
}

/**
 * @param {string} raw
 * @returns {FreeEvent | null}
 */
export function findFreeEvent(raw) {
  const id = normalizeEventId(raw);
  if (!id) return null;
  return (
    FREE_EVENTS.find(
      (event) =>
        normalizeEventId(event.id) === id || normalizeEventId(event.slug) === id
    ) || null
  );
}

/**
 * @param {FreeEvent} event
 */
export function eventPath(event) {
  return `/events/${event.slug || event.id}`;
}

/**
 * @param {string} ticketId
 */
export function ticketVerifyPath(ticketId) {
  return `/events/verify?ticket=${encodeURIComponent(normalizeTicketId(ticketId))}`;
}

/**
 * @param {string} raw
 * @returns {"pending" | "valid" | "checked_in" | "cancelled"}
 */
export function normalizeTicketStatus(raw) {
  const status = String(raw || "")
    .trim()
    .toLowerCase();
  if (status === "checked in" || status === "checked_in") return "checked_in";
  if (status === "cancelled" || status === "canceled" || status === "rejected") {
    return "cancelled";
  }
  if (status === "approved" || status === "valid" || status === "selected") {
    return "valid";
  }
  return "pending";
}

/**
 * @param {string} raw
 */
export function ticketAllowsEntry(raw) {
  const status = normalizeTicketStatus(raw);
  return status === "valid" || status === "checked_in";
}

/**
 * @param {FreeEvent} event
 */
export function formatEventWhen(event) {
  const dateLabel = formatEventDate(event.date);
  if (event.time) return `${dateLabel} · ${event.time}`;
  return dateLabel;
}

/**
 * @param {string} isoDate
 */
export function formatEventDate(isoDate) {
  const value = String(isoDate || "").trim();
  if (!value) return "Date to be announced";
  const date = new Date(`${value}T12:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}
