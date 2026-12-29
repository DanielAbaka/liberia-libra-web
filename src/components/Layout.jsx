import { Outlet } from "react-router-dom";
import { Header } from "./Header.jsx";
import { Footer } from "./Footer.jsx";
import { SupportChatWidget } from "./SupportChatWidget.jsx";
import { WhatsAppFloat } from "./WhatsAppFloat.jsx";
import { PageMeta } from "./PageMeta.jsx";
import { AnalyticsTracker } from "./AnalyticsTracker.jsx";

export function Layout() {
  return (
    <div className="flex min-h-screen flex-col">
      <PageMeta />
      <AnalyticsTracker />
      <Header />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <WhatsAppFloat />
      <SupportChatWidget />
    </div>
  );
}
