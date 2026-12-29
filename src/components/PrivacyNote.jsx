import { Link } from "react-router-dom";

export function PrivacyNote({ children }) {
  return (
    <p className="mt-3 text-xs leading-relaxed text-neutral-500 sm:text-sm">
      {children}{" "}
      <Link
        to="/privacy"
        className="font-semibold text-[var(--color-ll-accent)] hover:underline"
      >
        Privacy notice
      </Link>
      .
    </p>
  );
}
