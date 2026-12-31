/**
 * Free-event registration and QR ticket checks.
 * Local Vite stores tickets on disk. The live site uses the office Google Sheet
 * when GOOGLE_EVENTS_WEBAPP_URL is set.
 */

import fs from "node:fs";
import path from "node:path";
import {
  findFreeEvent,
  isEventUpcoming,
  isPublicFreeEvent,
  listUpcomingFreeEvents,
  normalizeEventId,
  normalizeTicketId,
  normalizeTicketStatus,
  ticketAllowsEntry,
} from "../src/data/freeEvents.js";
import { normalizeLiberiaPhone } from "../src/lib/phoneNumber.js";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const TICKET_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

function storePath() {
  return path.join(process.cwd(), "server", "data", "event-tickets.json");
}

function readLocalTickets() {
  try {
    const parsed = JSON.parse(fs.readFileSync(storePath(), "utf8"));
    if (Array.isArray(parsed?.tickets)) return parsed.tickets;
  } catch {
    // First run or unreadable store.
  }
  return [];
}

function writeLocalTickets(tickets) {
  fs.mkdirSync(path.dirname(storePath()), { recursive: true });
  fs.writeFileSync(storePath(), JSON.stringify({ tickets }, null, 2));
}

function publicEvent(event) {
  return {
    id: event.id,
    slug: event.slug || event.id,
    title: event.title,
    summary: event.summary,
    description: event.description,
    date: event.date,
    time: event.time || "",
    venue: event.venue,
    capacity: Number(event.capacity) > 0 ? Number(event.capacity) : 0,
    status: event.status || "open",
  };
}

function publicTicket(ticket, event) {
  return {
    ticketId: ticket.ticketId,
    eventId: ticket.eventId,
    eventTitle: ticket.eventTitle || event?.title || "",
    eventDate: ticket.eventDate || event?.date || "",
    eventTime: ticket.eventTime || event?.time || "",
    venue: ticket.venue || event?.venue || "",
    holderName: ticket.holderName,
    status: normalizeTicketStatus(ticket.status),
    registeredOn: ticket.registeredOn || "",
    checkedInOn: ticket.checkedInOn || "",
  };
}

function normalizeSheetTicketResult(data) {
  if (!data || typeof data !== "object") return data;
  if (data.ticket) {
    return { ...data, ticket: publicTicket(data.ticket) };
  }
  return data;
}

function makeTicketId() {
  let body = "";
  for (let i = 0; i < 8; i += 1) {
    body += TICKET_ALPHABET[Math.floor(Math.random() * TICKET_ALPHABET.length)];
  }
  return `LLFE-${body}`;
}

function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

function cleanText(value, max = 120) {
  return String(value || "")
    .trim()
    .replace(/\s+/g, " ")
    .slice(0, max);
}

function validateRegistration(input) {
  const eventId = normalizeEventId(input?.eventId);
  const name = cleanText(input?.name, 80);
  const email = cleanText(input?.email, 120).toLowerCase();
  const phone = normalizeLiberiaPhone(input?.phone);
  const organization = cleanText(input?.organization, 80);

  if (!eventId || !name || !email || !phone) {
    return { ok: false, error: "validation" };
  }
  if (!EMAIL_RE.test(email)) {
    return { ok: false, error: "validation" };
  }
  return { ok: true, eventId, name, email, phone, organization };
}

async function callSheet(webAppUrl, payload) {
  const response = await fetch(webAppUrl, {
    method: "POST",
    redirect: "follow",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });
  if (!response.ok) return { ok: false, error: "network" };
  const data = await response.json();
  if (!data || typeof data !== "object") return { ok: false, error: "network" };
  return data;
}

async function getSheet(webAppUrl, params) {
  const url = new URL(webAppUrl);
  Object.entries(params).forEach(([key, value]) => {
    url.searchParams.set(key, value);
  });
  const response = await fetch(url, {
    method: "GET",
    redirect: "follow",
    headers: { Accept: "application/json" },
  });
  if (!response.ok) return { ok: false, error: "network" };
  const data = await response.json();
  if (!data || typeof data !== "object") return { ok: false, error: "network" };
  return data;
}

function normalizeSheetEvent(event) {
  if (!event) return null;
  const id = normalizeEventId(event.id || event.slug);
  if (!id || !String(event.title || "").trim()) return null;
  return publicEvent({
    id,
    slug: normalizeEventId(event.slug || id) || id,
    title: String(event.title || "").trim(),
    summary: String(event.summary || "").trim(),
    description: String(event.description || "").trim(),
    date: String(event.date || "").trim(),
    time: String(event.time || "").trim(),
    venue: String(event.venue || "").trim(),
    capacity: event.capacity,
    status: event.status || "open",
  });
}

/**
 * @param {{ webAppUrl?: string }} [options]
 */
export async function listPublicEvents(options = {}) {
  const webAppUrl = String(options.webAppUrl || "").trim();
  if (webAppUrl) {
    try {
      const data = await getSheet(webAppUrl, { action: "list" });
      if (!data.ok) return { ok: false, error: data.error || "network" };
      const events = Array.isArray(data.events)
        ? data.events
            .map(normalizeSheetEvent)
            .filter((event) => isPublicFreeEvent(event))
        : [];
      return { ok: true, events };
    } catch {
      return { ok: false, error: "network" };
    }
  }

  return {
    ok: true,
    events: listUpcomingFreeEvents().map(publicEvent),
  };
}

/**
 * @param {string} raw
 * @param {{ webAppUrl?: string }} [options]
 */
export async function getPublicEvent(raw, options = {}) {
  const id = normalizeEventId(raw);
  if (!id) return { ok: false, error: "validation" };

  const webAppUrl = String(options.webAppUrl || "").trim();
  if (webAppUrl) {
    try {
      const data = await getSheet(webAppUrl, { action: "event", id });
      if (!data.ok) return { ok: false, error: data.error || "network" };
      const event = normalizeSheetEvent(data.event);
      if (!data.found || !isPublicFreeEvent(event)) {
        return { ok: true, found: false };
      }
      return { ok: true, found: true, event };
    } catch {
      return { ok: false, error: "network" };
    }
  }

  const event = findFreeEvent(id);
  if (!isPublicFreeEvent(event)) {
    return { ok: true, found: false };
  }
  return { ok: true, found: true, event: publicEvent(event) };
}

async function resolveEvent(raw, options = {}) {
  const result = await getPublicEvent(raw, options);
  if (!result.ok) return result;
  if (!result.found || !result.event) return { ok: false, error: "not_found" };
  return { ok: true, event: result.event };
}

/**
 * @param {Record<string, unknown>} input
 * @param {{ webAppUrl?: string, allowLocalStore?: boolean }} [options]
 */
export async function registerForEvent(input, options = {}) {
  const fields = validateRegistration(input);
  if (!fields.ok) return fields;

  const resolved = await resolveEvent(fields.eventId, options);
  if (!resolved.ok) return resolved;
  const event = resolved.event;
  if ((event.status || "open") !== "open" || !isEventUpcoming(event)) {
    return { ok: false, error: "closed" };
  }

  const webAppUrl = String(options.webAppUrl || "").trim();
  if (webAppUrl) {
    try {
      const result = normalizeSheetTicketResult(
        await callSheet(webAppUrl, {
          action: "register",
          eventId: event.id,
          eventTitle: event.title,
          eventDate: event.date,
          eventTime: event.time || "",
          venue: event.venue,
          capacity: Number(event.capacity) > 0 ? Number(event.capacity) : 0,
          name: fields.name,
          email: fields.email,
          phone: fields.phone,
          organization: fields.organization,
        })
      );
      if (result?.existing) return { ok: false, error: "duplicate" };
      return result;
    } catch {
      return { ok: false, error: "network" };
    }
  }

  if (!options.allowLocalStore) {
    return { ok: false, error: "not_configured" };
  }

  const tickets = readLocalTickets();
  const existing = tickets.find(
    (row) =>
      (normalizeEventId(row.eventId) === normalizeEventId(event.id) ||
        normalizeEventId(row.eventId) === normalizeEventId(event.slug)) &&
      String(row.email || "")
        .trim()
        .toLowerCase() === fields.email &&
      normalizeTicketStatus(row.status) !== "cancelled"
  );
  if (existing) {
    return { ok: false, error: "duplicate" };
  }

  const capacity = Number(event.capacity) > 0 ? Number(event.capacity) : 0;
  if (capacity) {
    const taken = tickets.filter(
      (row) =>
        normalizeEventId(row.eventId) === normalizeEventId(event.id) &&
        ticketAllowsEntry(row.status)
    ).length;
    if (taken >= capacity) return { ok: false, error: "full" };
  }

  let ticketId = makeTicketId();
  while (tickets.some((row) => row.ticketId === ticketId)) {
    ticketId = makeTicketId();
  }

  const ticket = {
    ticketId,
    eventId: event.id,
    eventTitle: event.title,
    eventDate: event.date,
    eventTime: event.time || "",
    venue: event.venue,
    holderName: fields.name,
    email: fields.email,
    phone: fields.phone,
    organization: fields.organization,
    status: "pending",
    registeredOn: todayIso(),
    checkedInOn: "",
  };
  tickets.push(ticket);
  writeLocalTickets(tickets);
  return { ok: true, existing: false, ticket: publicTicket(ticket, event) };
}

/**
 * @param {string} raw
 * @param {{ webAppUrl?: string, allowLocalStore?: boolean }} [options]
 */
export async function lookupEventTicket(raw, options = {}) {
  const ticketId = normalizeTicketId(raw);
  if (!ticketId) return { ok: false, error: "validation" };

  const webAppUrl = String(options.webAppUrl || "").trim();
  if (webAppUrl) {
    try {
      const url = new URL(webAppUrl);
      url.searchParams.set("action", "lookup");
      url.searchParams.set("ticket", ticketId);
      const response = await fetch(url, {
        method: "GET",
        redirect: "follow",
        headers: { Accept: "application/json" },
      });
      if (!response.ok) return { ok: false, error: "network" };
      const data = await response.json();
      if (!data || data.ok === false) {
        return { ok: false, error: data?.error || "network" };
      }
      return normalizeSheetTicketResult(data);
    } catch {
      return { ok: false, error: "network" };
    }
  }

  if (!options.allowLocalStore) {
    return { ok: false, error: "not_configured" };
  }

  const ticket = readLocalTickets().find(
    (row) => normalizeTicketId(row.ticketId) === ticketId
  );
  if (!ticket || normalizeTicketStatus(ticket.status) === "cancelled") {
    return { ok: true, found: false };
  }
  return {
    ok: true,
    found: true,
    ticket: publicTicket(ticket, findFreeEvent(ticket.eventId)),
  };
}

function attendanceCodesMatch(expected, provided) {
  const left = String(expected || "")
    .trim()
    .toLowerCase();
  const right = String(provided || "")
    .trim()
    .toLowerCase();
  return Boolean(left) && left === right;
}

/**
 * @param {{ ticket?: string, attendanceCode?: string, code?: string }} input
 * @param {{ webAppUrl?: string, allowLocalStore?: boolean }} [options]
 */
export async function checkInEventTicket(input, options = {}) {
  const ticketId = normalizeTicketId(input?.ticket);
  const attendanceCode = String(input?.attendanceCode || input?.code || "").trim();
  if (!ticketId) return { ok: false, error: "validation" };
  if (!attendanceCode) return { ok: false, error: "forbidden" };

  const webAppUrl = String(options.webAppUrl || "").trim();
  if (webAppUrl) {
    try {
      return normalizeSheetTicketResult(
        await callSheet(webAppUrl, {
          action: "checkin",
          ticket: ticketId,
          attendanceCode,
        })
      );
    } catch {
      return { ok: false, error: "network" };
    }
  }

  if (!options.allowLocalStore) {
    return { ok: false, error: "not_configured" };
  }

  const tickets = readLocalTickets();
  const ticket = tickets.find(
    (row) => normalizeTicketId(row.ticketId) === ticketId
  );
  if (!ticket || normalizeTicketStatus(ticket.status) === "cancelled") {
    return { ok: true, found: false };
  }
  if (!ticketAllowsEntry(ticket.status)) {
    return {
      ok: true,
      found: true,
      ticket: publicTicket(ticket, findFreeEvent(ticket.eventId)),
    };
  }

  const event = findFreeEvent(ticket.eventId);
  const expected = String(event?.attendanceCode || "").trim();
  if (!expected) return { ok: false, error: "not_configured" };
  if (!attendanceCodesMatch(expected, attendanceCode)) {
    return { ok: false, error: "forbidden" };
  }
  if (normalizeTicketStatus(ticket.status) === "checked_in") {
    return {
      ok: true,
      found: true,
      alreadyUsed: true,
      ticket: publicTicket(ticket, event),
    };
  }

  ticket.status = "checked_in";
  ticket.checkedInOn = todayIso();
  writeLocalTickets(tickets);
  return {
    ok: true,
    found: true,
    ticket: publicTicket(ticket, event),
  };
}

function statusFor(result) {
  if (result.ok) return 200;
  if (result.error === "network") return 502;
  if (result.error === "forbidden") return 403;
  if (result.error === "not_configured") return 503;
  if (result.error === "not_found") return 404;
  return 400;
}

/**
 * @param {import("node:http").IncomingMessage} req
 * @param {import("node:http").ServerResponse} res
 * @param {{ webAppUrl?: string, staffKey?: string, allowOpenDev?: boolean, allowLocalStore?: boolean }} [options]
 */
export async function handleEventsHttp(req, res, options = {}) {
  const send = (status, data) => {
    res.statusCode = status;
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.setHeader("Cache-Control", "no-store");
    res.end(JSON.stringify(data));
  };

  if (req.method === "OPTIONS") {
    res.statusCode = 204;
    res.end();
    return;
  }

  const requestUrl = new URL(req.url || "/", "http://localhost");

  if (req.method === "GET") {
    const action = requestUrl.searchParams.get("action") || "list";
    if (action === "list") {
      const result = await listPublicEvents(options);
      send(statusFor(result), result);
      return;
    }
    if (action === "event") {
      const result = await getPublicEvent(
        requestUrl.searchParams.get("id") || "",
        options
      );
      send(statusFor(result), result);
      return;
    }
    if (action === "ticket") {
      const result = await lookupEventTicket(
        requestUrl.searchParams.get("id") || "",
        options
      );
      send(statusFor(result), result);
      return;
    }
    send(400, { ok: false, error: "validation" });
    return;
  }

  if (req.method !== "POST") {
    send(405, { ok: false, error: "validation" });
    return;
  }

  const chunks = [];
  req.on("data", (chunk) => chunks.push(chunk));
  req.on("end", async () => {
    let payload = {};
    try {
      payload = JSON.parse(Buffer.concat(chunks).toString("utf8") || "{}");
    } catch {
      send(400, { ok: false, error: "validation" });
      return;
    }

    const action = String(payload.action || "register");
    const result =
      action === "checkin"
        ? await checkInEventTicket(payload, options)
        : await registerForEvent(payload, options);
    send(statusFor(result), result);
  });
}
