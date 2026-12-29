import { useEffect, useId, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { PRIMARY_PHONE } from "../data/companyContact.js";
import { telHref, whatsappHref } from "../lib/contactLinks.js";
import {
  answerLibraQuestion,
  LIBRA_AGENT_SUGGESTIONS,
} from "../lib/libraAgent.js";

const SUPPORT_EMAIL = "liberialibrainc@gmail.com";

const INITIAL_BOT =
  "Hi — I can answer from the official Liberia Libra information sheet. Ask about fees, courses, payment, enrollment, location, or contact details.";

export function SupportChatWidget() {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const [messages, setMessages] = useState(() => [
    { role: "bot", text: INITIAL_BOT },
  ]);
  const [context, setContext] = useState({});
  const panelId = useId();
  const listRef = useRef(null);
  const openBtnRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
    const t = window.setTimeout(() => inputRef.current?.focus({ preventScroll: true }), 100);
    return () => window.clearTimeout(t);
  }, [open, messages]);

  function ask(question) {
    const text = question.trim();
    if (!text) return;
    const answer = answerLibraQuestion(text, context);
    setMessages((m) => [
      ...m,
      { role: "user", text },
      { role: "bot", text: answer.text, link: answer.link },
    ]);
    setContext({
      lastIntent: answer.intent,
      lastTrack: answer.lastTrack ?? context.lastTrack ?? null,
      lastLevel: answer.lastLevel ?? context.lastLevel ?? null,
    });
    setDraft("");
  }

  function handleSend(e) {
    e.preventDefault();
    ask(draft);
  }

  function handleComposerKey(e) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      ask(draft);
    }
  }

  function close() {
    setOpen(false);
    openBtnRef.current?.focus();
  }

  return (
    <>
      <button
        ref={openBtnRef}
        type="button"
        onClick={() => setOpen((o) => !o)}
        className={`fixed bottom-4 right-4 z-[60] flex h-14 w-14 items-center justify-center rounded-full shadow-float ring-2 ring-white/90 transition hover:brightness-110 hover:scale-105 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-ll-accent)] min-[400px]:bottom-6 min-[400px]:right-6 ${
          open ? "bg-neutral-800 ring-white/20" : "bg-[var(--color-ll-accent)]"
        } text-white`}
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        aria-label={open ? "Close support chat" : "Open support chat"}
      >
        {open ? <IconClose /> : <IconChat />}
      </button>

      {open ? (
        <>
          <button
            type="button"
            className="fixed inset-0 z-[55] bg-black/40 md:bg-transparent"
            aria-label="Close support chat"
            onClick={close}
          />
          <div
            id={panelId}
            role="dialog"
            aria-modal="true"
            aria-labelledby={`${panelId}-title`}
            className="fixed inset-x-0 bottom-0 z-[60] flex h-[min(92dvh,720px)] max-h-[92dvh] flex-col overflow-hidden rounded-t-3xl border border-neutral-200/90 bg-white shadow-float ring-1 ring-black/[0.04] md:inset-auto md:bottom-6 md:right-6 md:h-[min(88dvh,680px)] md:w-[min(100vw-2rem,420px)] md:rounded-2xl"
          >
            <div className="flex items-center justify-between gap-2 border-b border-neutral-100 bg-neutral-50/50 px-4 py-3.5">
              <div className="min-w-0">
                <p
                  id={`${panelId}-title`}
                  className="font-[family-name:var(--font-display)] text-sm font-bold text-[#1a1a4b] sm:text-base"
                >
                  Libra assistant
                </p>
                <p className="text-xs text-neutral-500">
                  Information sheet answers · fees · enrollment · contact
                </p>
              </div>
              <button
                type="button"
                onClick={close}
                className="rounded-full p-2 text-neutral-500 transition hover:bg-neutral-200/80"
                aria-label="Close"
              >
                <IconClose className="h-5 w-5" />
              </button>
            </div>

            <div
              ref={listRef}
              className="min-h-0 flex-1 space-y-3 overflow-y-auto px-4 py-3"
            >
              {messages.map((msg, i) => (
                <div
                  key={`${msg.role}-${i}-${msg.text.slice(0, 12)}`}
                  className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[90%] rounded-2xl px-3 py-2 text-sm leading-relaxed ${
                      msg.role === "user"
                        ? "bg-[var(--color-ll-accent)] text-white"
                        : "bg-neutral-100 text-neutral-800"
                    }`}
                  >
                    <p className="whitespace-pre-line">{msg.text}</p>
                    {msg.role === "bot" && msg.link ? (
                      <Link
                        to={msg.link.to}
                        onClick={close}
                        className="mt-2 inline-flex text-sm font-semibold text-[var(--color-ll-accent)] underline"
                      >
                        {msg.link.label} →
                      </Link>
                    ) : null}
                  </div>
                </div>
              ))}
            </div>

            <div className="shrink-0 border-t border-neutral-200 px-4 py-3">
              <p className="mb-2 text-xs font-semibold text-neutral-600">Try asking</p>
              <div className="flex max-h-24 flex-wrap gap-2 overflow-y-auto md:max-h-none">
                {LIBRA_AGENT_SUGGESTIONS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => ask(prompt)}
                    className="rounded-full border border-neutral-200 bg-neutral-50 px-3 py-1.5 text-xs font-medium text-neutral-800 hover:border-[var(--color-ll-accent)] hover:bg-white"
                  >
                    {prompt}
                  </button>
                ))}
              </div>

              <form onSubmit={handleSend} className="mt-3">
                <label htmlFor={`${panelId}-msg`} className="sr-only">
                  Ask the Libra assistant
                </label>
                <textarea
                  id={`${panelId}-msg`}
                  ref={inputRef}
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  onKeyDown={handleComposerKey}
                  rows={2}
                  placeholder="Ask a question, for example: How much is ICT beginner?"
                  className="w-full resize-none rounded-xl border border-neutral-300 px-3 py-2 text-sm text-neutral-900 outline-none placeholder:text-neutral-400 focus:border-[var(--color-ll-accent)]"
                />
                <button
                  type="submit"
                  className="mt-2 w-full min-h-11 rounded-xl bg-[var(--color-ll-accent)] text-sm font-semibold text-white hover:brightness-110"
                >
                  Ask
                </button>
              </form>

              <p className="mb-2 mt-3 text-xs font-semibold text-neutral-600">Need a person?</p>
              <div className="flex flex-wrap gap-2">
                <Link
                  to="/training"
                  onClick={close}
                  className="rounded-full bg-[#1a1a4b] px-3 py-1.5 text-xs font-semibold text-white no-underline hover:brightness-110"
                >
                  Training
                </Link>
                <Link
                  to="/pay"
                  onClick={close}
                  className="rounded-full border border-[#1a1a4b] px-3 py-1.5 text-xs font-semibold text-[#1a1a4b] no-underline hover:bg-neutral-50"
                >
                  How to pay
                </Link>
                <Link
                  to="/contact"
                  onClick={close}
                  className="rounded-full border border-[var(--color-ll-accent)] px-3 py-1.5 text-xs font-semibold text-[var(--color-ll-accent)] no-underline hover:bg-red-50"
                >
                  Contact
                </Link>
                <a
                  href={telHref(PRIMARY_PHONE.e164)}
                  className="rounded-full border border-[#1a1a4b] px-3 py-1.5 text-xs font-semibold text-[#1a1a4b] no-underline hover:bg-neutral-50"
                >
                  Call
                </a>
                <a
                  href={whatsappHref(
                    PRIMARY_PHONE.whatsapp,
                    "Hello Liberia Libra, I would like to ask about your programs."
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-full bg-[#25D366] px-3 py-1.5 text-xs font-semibold text-white no-underline hover:brightness-110"
                >
                  WhatsApp
                </a>
                <a
                  href={`mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent("Liberia Libra — assistant follow-up")}`}
                  className="rounded-full border border-[#1a1a4b] px-3 py-1.5 text-xs font-semibold text-[#1a1a4b] no-underline hover:bg-neutral-50"
                >
                  Email
                </a>
              </div>
            </div>
          </div>
        </>
      ) : null}
    </>
  );
}

function IconChat() {
  return (
    <svg className="h-7 w-7" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M12 3C7.03 3 3 6.58 3 11c0 2.13 1.03 4.05 2.71 5.4L4 21l4.85-1.62A9.3 9.3 0 0012 19c4.97 0 9-3.58 9-8s-4.03-8-9-8z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="9" cy="11" r="1" fill="currentColor" />
      <circle cx="12" cy="11" r="1" fill="currentColor" />
      <circle cx="15" cy="11" r="1" fill="currentColor" />
    </svg>
  );
}

function IconClose({ className = "h-6 w-6" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden>
      <path d="M18 6L6 18M6 6l12 12" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
