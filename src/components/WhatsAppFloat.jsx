import { useEffect, useState } from "react";
import { PRIMARY_PHONE } from "../data/companyContact.js";
import { whatsappHref } from "../lib/contactLinks.js";

const WHATSAPP_PREFILL =
  "Hello Liberia Libra, I would like to ask about your programs.";

export function WhatsAppFloat() {
  const [chatOpen, setChatOpen] = useState(false);

  useEffect(() => {
    const sync = () => {
      setChatOpen(Boolean(document.querySelector('[aria-label="Close support chat"]')));
    };
    sync();
    const observer = new MutationObserver(sync);
    observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["aria-label", "aria-expanded"],
    });
    return () => observer.disconnect();
  }, []);

  if (chatOpen) return null;

  return (
    <a
      href={whatsappHref(PRIMARY_PHONE.whatsapp, WHATSAPP_PREFILL)}
      target="_blank"
      rel="noopener noreferrer"
      className="fixed bottom-[5.25rem] right-4 z-[60] flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-float ring-2 ring-white/90 transition hover:brightness-110 hover:scale-105 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#128C7E] min-[400px]:bottom-[6.25rem] min-[400px]:right-6"
      aria-label={`Chat on WhatsApp at ${PRIMARY_PHONE.display}`}
    >
      <WhatsAppIcon className="h-7 w-7" />
    </a>
  );
}

function WhatsAppIcon({ className = "h-7 w-7" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M12.04 2C6.58 2 2.15 6.4 2.15 11.83c0 1.74.46 3.44 1.33 4.94L2 22l5.39-1.41a10 10 0 0 0 4.65 1.18h.01c5.46 0 9.89-4.4 9.89-9.83C21.94 6.4 17.5 2 12.04 2zm5.76 13.99c-.24.68-1.4 1.3-1.94 1.38-.5.07-1.13.1-1.82-.11-.42-.13-.96-.31-1.65-.61-2.9-1.26-4.79-4.2-4.93-4.39-.14-.19-1.15-1.53-1.15-2.92 0-1.39.73-2.07.99-2.35.26-.28.57-.35.76-.35h.55c.17 0 .41-.07.64.49.24.58.81 2 .88 2.14.07.14.12.31.02.5-.1.19-.14.31-.28.48-.14.17-.3.37-.42.5-.14.14-.28.29-.12.56.16.28.71 1.17 1.53 1.9 1.05.93 1.94 1.22 2.21 1.36.28.14.44.12.6-.07.17-.19.7-.81.89-1.09.19-.28.37-.23.64-.14.26.1 1.67.79 1.96.93.28.14.47.21.54.33.07.12.07.68-.17 1.36z" />
    </svg>
  );
}
