import { Routes, Route } from "react-router-dom";
import { Layout } from "./components/Layout.jsx";
import { HomePage } from "./pages/HomePage.jsx";
import { AboutPage } from "./pages/AboutPage.jsx";
import { ServicesPage } from "./pages/ServicesPage.jsx";
import { TrainingPage } from "./pages/TrainingPage.jsx";
import { PortfolioPage } from "./pages/PortfolioPage.jsx";
import { BlogPage } from "./pages/BlogPage.jsx";
import { GalleryPage } from "./pages/GalleryPage.jsx";
import { ContactPage } from "./pages/ContactPage.jsx";
import { ScholarshipPage } from "./pages/ScholarshipPage.jsx";
import { PrivacyPage } from "./pages/PrivacyPage.jsx";
import { FaqPage } from "./pages/FaqPage.jsx";
import { PayPage } from "./pages/PayPage.jsx";
import { TermsPage } from "./pages/TermsPage.jsx";
import { CertificatesPage } from "./pages/CertificatesPage.jsx";
import { EventsPage } from "./pages/EventsPage.jsx";
import { EventDetailPage } from "./pages/EventDetailPage.jsx";
import { EventVerifyPage } from "./pages/EventVerifyPage.jsx";
import { BlogPostPage } from "./pages/BlogPostPage.jsx";
import { StatsPage } from "./pages/StatsPage.jsx";
import { NotFoundPage } from "./pages/NotFoundPage.jsx";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="about" element={<AboutPage />} />
        <Route path="services" element={<ServicesPage />} />
        <Route path="training" element={<TrainingPage />} />
        <Route path="scholarship" element={<ScholarshipPage />} />
        <Route path="portfolio" element={<PortfolioPage />} />
        <Route path="gallery" element={<GalleryPage />} />
        <Route path="blog" element={<BlogPage />} />
        <Route path="blog/:slug" element={<BlogPostPage />} />
        <Route path="contact" element={<ContactPage />} />
        <Route path="privacy" element={<PrivacyPage />} />
        <Route path="faq" element={<FaqPage />} />
        <Route path="pay" element={<PayPage />} />
        <Route path="terms" element={<TermsPage />} />
        <Route path="certificates" element={<CertificatesPage />} />
        <Route path="events" element={<EventsPage />} />
        <Route path="events/verify" element={<EventVerifyPage />} />
        <Route path="events/:slug" element={<EventDetailPage />} />
        <Route path="stats" element={<StatsPage />} />
      </Route>
    </Routes>
  );
}
