/**
 * Submit a site form through /api/google-form so the server can confirm
 * Google recorded the response.
 *
 * @param {"contact" | "scholarship" | "ict" | "vocational" | "professional"} form
 * @param {Record<string, string>} fields
 * @returns {Promise<{ ok: true, emailSent?: boolean, confirmation?: object } | { ok: false, error: string }>}
 */
export async function submitConfirmedGoogleForm(form, fields) {
  const base = import.meta.env.BASE_URL || "/";
  const prefix = base.endsWith("/") ? base : `${base}/`;

  try {
    const res = await fetch(`${prefix}api/google-form`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ form, fields }),
    });

    let data = null;
    try {
      data = await res.json();
    } catch {
      data = null;
    }

    if (data && data.ok === true) {
      return {
        ok: true,
        emailSent: Boolean(data.emailSent),
        confirmation: data.confirmation || null,
      };
    }
    if (data && typeof data.error === "string") {
      return { ok: false, error: data.error };
    }
    if (!res.ok) {
      return { ok: false, error: res.status >= 500 ? "network" : "rejected" };
    }
    return { ok: false, error: "unknown" };
  } catch {
    return { ok: false, error: "network" };
  }
}
