const GA_ID = String(import.meta.env.VITE_GA_MEASUREMENT_ID || "").trim();

function apiPrefix() {
  const base = import.meta.env.BASE_URL || "/";
  return base.endsWith("/") ? base : `${base}/`;
}

function loadGoogleAnalytics() {
  if (!GA_ID || typeof window === "undefined") return;
  if (window.__LL_GA_LOADED__) return;
  window.__LL_GA_LOADED__ = true;

  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() {
    window.dataLayer.push(arguments);
  };
  window.gtag("js", new Date());
  window.gtag("config", GA_ID, { send_page_view: false });

  const script = document.createElement("script");
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA_ID)}`;
  document.head.appendChild(script);
}

/**
 * Record an anonymous page view.
 * @param {string} path
 */
export function trackPageView(path) {
  if (typeof window === "undefined") return;
  if (path.startsWith("/stats")) return;

  loadGoogleAnalytics();
  if (GA_ID && typeof window.gtag === "function") {
    window.gtag("event", "page_view", {
      page_path: path,
      page_title: document.title,
      page_location: window.location.href,
    });
  }

  const payload = JSON.stringify({
    path,
    title: document.title,
    referrer: document.referrer || "",
  });

  const url = `${apiPrefix()}api/analytics`;
  try {
    if (navigator.sendBeacon) {
      const blob = new Blob([payload], { type: "application/json" });
      if (navigator.sendBeacon(url, blob)) return;
    }
  } catch {
    // Fall through to fetch.
  }

  fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: payload,
    keepalive: true,
  }).catch(() => {});
}
