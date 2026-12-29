export function ConfirmationReceipt({ confirmation, emailSent }) {
  if (!confirmation) return null;

  return (
    <div className="mt-4 rounded-xl border border-neutral-200 bg-white px-3 py-3 text-sm text-neutral-800 sm:px-4">
      <p className="font-semibold text-[#1a1a4b]">{confirmation.title}</p>
      <p className="mt-1 text-neutral-600">
        Keep this confirmation as proof of submission.
      </p>
      <ul className="mt-3 space-y-1 text-neutral-700">
        {(confirmation.lines || []).map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ul>
      <p className="mt-3 text-neutral-700">
        {emailSent
          ? `A copy was sent to ${confirmation.email}.`
          : "Save or print this confirmation for your records."}
      </p>
      <button
        type="button"
        onClick={() => window.print()}
        className="mt-3 inline-flex min-h-11 items-center rounded-full border border-neutral-300 bg-white px-4 text-sm font-semibold text-[#1a1a4b] hover:bg-neutral-50"
      >
        Print confirmation
      </button>
    </div>
  );
}
