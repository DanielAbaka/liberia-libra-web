/**
 * Certificate lookup against the office Google Sheet, with a local fallback.
 * The browser never talks to Google directly.
 */

import { CERTIFICATES, findCertificate, normalizeCertificateId } from "../src/data/certificates.js";

/**
 * @param {string} raw
 * @param {{ webAppUrl?: string }} [options]
 */
export async function lookupCertificate(raw, options = {}) {
  const id = normalizeCertificateId(raw);
  if (!id) return { ok: false, error: "validation" };

  const webAppUrl = String(options.webAppUrl || "").trim();
  if (webAppUrl) {
    return lookupFromSheet(id, webAppUrl);
  }

  const record = findCertificate(id);
  if (record) {
    return { ok: true, found: true, published: CERTIFICATES.length > 0, record };
  }
  return { ok: true, found: false, published: CERTIFICATES.length > 0 };
}

/**
 * @param {string} id
 * @param {string} webAppUrl
 */
async function lookupFromSheet(id, webAppUrl) {
  try {
    const url = new URL(webAppUrl);
    url.searchParams.set("id", id);
    const response = await fetch(url, {
      method: "GET",
      redirect: "follow",
      headers: { Accept: "application/json" },
    });
    if (!response.ok) {
      return { ok: false, error: "network" };
    }
    const data = await response.json();
    if (!data || data.ok === false) {
      return { ok: false, error: data?.error || "network" };
    }
    if (data.found && data.record) {
      return {
        ok: true,
        found: true,
        published: true,
        record: {
          id: normalizeCertificateId(data.record.id || id),
          holderName: String(data.record.holderName || "").trim(),
          program: String(data.record.program || "").trim(),
          cohort: String(data.record.cohort || "").trim(),
          issuedOn: String(data.record.issuedOn || "").trim(),
        },
      };
    }
    return {
      ok: true,
      found: false,
      published: Boolean(data.published),
    };
  } catch {
    return { ok: false, error: "network" };
  }
}

/**
 * @param {import("node:http").IncomingMessage} req
 * @param {import("node:http").ServerResponse} res
 * @param {{ webAppUrl?: string }} [options]
 */
export async function handleCertificateHttp(req, res, options = {}) {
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

  if (req.method !== "GET") {
    send(405, { ok: false, error: "validation" });
    return;
  }

  const requestUrl = new URL(req.url || "/", "http://localhost");
  const result = await lookupCertificate(requestUrl.searchParams.get("id") || "", options);
  const status = result.ok ? 200 : result.error === "network" ? 502 : 400;
  send(status, result);
}
