/** @param {string} e164 */
export function telHref(e164) {
  return `tel:${e164}`;
}

/**
 * @param {string} whatsappDigits Digits only, including country code.
 * @param {string} [text]
 */
export function whatsappHref(whatsappDigits, text) {
  const base = `https://wa.me/${whatsappDigits}`;
  if (!text) return base;
  return `${base}?text=${encodeURIComponent(text)}`;
}
