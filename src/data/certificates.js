/**
 * Local fallback certificate registry.
 * Live checks use the office Google Sheet when GOOGLE_CERTIFICATES_WEBAPP_URL is set.
 * Do not publish sample or placeholder certificate numbers.
 *
 * @typedef {{
 *   id: string,
 *   holderName: string,
 *   program: string,
 *   cohort?: string,
 *   issuedOn?: string,
 * }} CertificateRecord
 *
 * @type {CertificateRecord[]}
 */
export const CERTIFICATES = [];

/**
 * @param {string} raw
 * @returns {string}
 */
export function normalizeCertificateId(raw) {
  return String(raw || "")
    .trim()
    .toUpperCase()
    .replace(/\s+/g, "");
}

/**
 * @param {string} raw
 * @returns {CertificateRecord | null}
 */
export function findCertificate(raw) {
  const id = normalizeCertificateId(raw);
  if (!id) return null;
  return CERTIFICATES.find((row) => normalizeCertificateId(row.id) === id) || null;
}
