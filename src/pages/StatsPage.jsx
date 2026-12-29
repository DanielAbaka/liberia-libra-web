import { useEffect, useState } from "react";

export function StatsPage() {
  const [state, setState] = useState({ status: "loading", data: null, error: "" });

  useEffect(() => {
    let cancelled = false;
    const params = new URLSearchParams(window.location.search);
    const key = params.get("key") || "";
    const query = key ? `?key=${encodeURIComponent(key)}` : "";

    fetch(`/api/analytics/summary${query}`)
      .then(async (res) => {
        const data = await res.json().catch(() => null);
        if (cancelled) return;
        if (!res.ok || !data?.ok) {
          setState({
            status: "error",
            data: null,
            error:
              data?.error === "forbidden"
                ? "Stats are available to site administrators."
                : "Could not load visitor stats.",
          });
          return;
        }
        setState({ status: "ready", data, error: "" });
      })
      .catch(() => {
        if (!cancelled) {
          setState({
            status: "error",
            data: null,
            error: "Could not load visitor stats.",
          });
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="min-h-[50vh] overflow-x-hidden bg-[var(--color-ll-page)] px-3 py-10 sm:px-6 sm:py-16">
      <div className="mx-auto max-w-3xl">
        <p className="text-[0.65rem] font-bold uppercase tracking-wider text-[#5a7a2e] sm:text-xs">
          Admin
        </p>
        <h1 className="mt-2 font-[family-name:var(--font-display)] text-2xl font-bold leading-tight text-[#1a1a4b] min-[400px]:text-3xl sm:text-4xl">
          Visitor stats
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-neutral-600 sm:text-base">
          Anonymous page-view counts for this website. No names, emails, or form
          answers are stored here.
        </p>

        {state.status === "loading" ? (
          <p className="mt-8 text-sm text-neutral-600">Loading stats…</p>
        ) : null}

        {state.status === "error" ? (
          <p className="mt-8 text-sm text-neutral-700" role="alert">
            {state.error}
          </p>
        ) : null}

        {state.status === "ready" && state.data ? (
          <div className="mt-8 space-y-6">
            <p className="text-sm text-neutral-700">
              Total page views:{" "}
              <strong className="text-neutral-900">{state.data.total}</strong>
            </p>
            <div className="overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-card">
              <table className="w-full text-left text-sm">
                <thead className="bg-neutral-50 text-xs uppercase tracking-wide text-neutral-500">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Page</th>
                    <th className="px-4 py-3 font-semibold">Views</th>
                  </tr>
                </thead>
                <tbody>
                  {state.data.pages.map((row) => (
                    <tr key={row.path} className="border-t border-neutral-100">
                      <td className="px-4 py-3 text-neutral-800">{row.path}</td>
                      <td className="px-4 py-3 font-semibold text-neutral-900">{row.views}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
