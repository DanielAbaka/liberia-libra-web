function apiPrefix() {
  const base = import.meta.env.BASE_URL || "/";
  return base.endsWith("/") ? base : `${base}/`;
}

async function readJson(response) {
  try {
    return await response.json();
  } catch {
    return { ok: false, error: "network" };
  }
}

export async function fetchFreeEvents() {
  const response = await fetch(`${apiPrefix()}api/events?action=list`, {
    headers: { Accept: "application/json" },
  });
  return readJson(response);
}

/**
 * @param {string} eventId
 */
export async function fetchFreeEvent(eventId) {
  const response = await fetch(
    `${apiPrefix()}api/events?action=event&id=${encodeURIComponent(eventId)}`,
    { headers: { Accept: "application/json" } }
  );
  return readJson(response);
}

/**
 * @param {{ eventId: string, name: string, email: string, phone: string, organization?: string }} fields
 */
export async function registerForFreeEvent(fields) {
  const response = await fetch(`${apiPrefix()}api/events`, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ action: "register", ...fields }),
  });
  return readJson(response);
}

/**
 * @param {string} ticketId
 */
export async function lookupFreeEventTicket(ticketId) {
  const response = await fetch(
    `${apiPrefix()}api/events?action=ticket&id=${encodeURIComponent(ticketId)}`,
    { headers: { Accept: "application/json" } }
  );
  return readJson(response);
}

/**
 * @param {{ ticket: string, attendanceCode: string }} fields
 */
export async function checkInFreeEventTicket(fields) {
  const response = await fetch(`${apiPrefix()}api/events`, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ action: "checkin", ...fields }),
  });
  return readJson(response);
}
