export const PHONE_HINT =
  "Use a Liberian number, for example +231 777 000 031 or 0777 000 031.";

export const PHONE_ERROR =
  "Enter a valid Liberian phone number, for example +231 777 000 031.";

/**
 * Keep only characters that can appear in a phone number.
 * @param {unknown} value
 */
export function sanitizePhoneInput(value) {
  return String(value || "")
    .replace(/[^\d+\s()-]/g, "")
    .slice(0, 22);
}

/**
 * Normalize a Liberian phone number to 231XXXXXXXXX.
 * Accepts 0777000031, 777000031, 231777000031, and +231 777 000 031.
 *
 * @param {unknown} raw
 * @returns {string}
 */
export function normalizeLiberiaPhone(raw) {
  let digits = String(raw || "").replace(/\D/g, "");
  if (!digits) return "";

  if (digits.startsWith("00231")) digits = digits.slice(2);
  if (digits.startsWith("2310") && digits.length === 13) {
    digits = `231${digits.slice(4)}`;
  }
  if (digits.startsWith("0") && digits.length === 10) {
    digits = `231${digits.slice(1)}`;
  }
  if (digits.length === 9) {
    digits = `231${digits}`;
  }

  return /^231[2-9]\d{8}$/.test(digits) ? digits : "";
}

/**
 * @param {unknown} raw
 */
export function isValidLiberiaPhone(raw) {
  return Boolean(normalizeLiberiaPhone(raw));
}

/**
 * @param {unknown} raw
 */
export function formatLiberiaPhone(raw) {
  const digits = normalizeLiberiaPhone(raw);
  if (!digits) return "";
  return `+${digits.slice(0, 3)} ${digits.slice(3, 6)} ${digits.slice(6, 9)} ${digits.slice(9)}`;
}
