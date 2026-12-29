/**
 * @param {string} id
 * @returns {Promise<{ ok: boolean, found?: boolean, published?: boolean, record?: object, error?: string }>}
 */
export async function lookupCertificate(id) {
  const response = await fetch(`/api/certificates?id=${encodeURIComponent(id)}`, {
    method: "GET",
    headers: { Accept: "application/json" },
  });
  const data = await response.json().catch(() => null);
  if (!response.ok || !data) {
    return { ok: false, error: data?.error || "network" };
  }
  return data;
}
