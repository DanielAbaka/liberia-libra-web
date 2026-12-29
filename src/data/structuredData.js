import { COMPANY_CONTACT } from "./companyContact.js";
import { FAQS } from "./faqs.js";
import { SITE_NAME, SITE_URL } from "./pageMeta.js";
import { getBlogPostBySlug } from "./blogPosts.js";

export function localBusinessJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": ["EducationalOrganization", "LocalBusiness"],
    name: SITE_NAME,
    url: SITE_URL,
    logo: `${SITE_URL}/${COMPANY_CONTACT.logoFile}`,
    image: `${SITE_URL}/hero/slide-6.jpg`,
    email: COMPANY_CONTACT.email,
    telephone: COMPANY_CONTACT.phones.map((phone) => phone.e164),
    address: {
      "@type": "PostalAddress",
      streetAddress: "Adjacent Aminata Filling Station, Caldwell Road",
      addressLocality: "Monrovia",
      addressCountry: "LR",
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: COMPANY_CONTACT.mapLat,
      longitude: COMPANY_CONTACT.mapLng,
    },
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
        opens: "08:00",
        closes: "17:00",
      },
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: "Saturday",
        opens: "09:00",
        closes: "14:00",
      },
    ],
    sameAs: [
      "https://www.facebook.com/libraincorporated",
      "https://www.linkedin.com/company/lib-libra-incorporated/",
      "https://www.youtube.com/@LiberiaLibraIncorporated",
    ],
  };
}

export function faqJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQS.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };
}

/** @param {string} pathname */
export function pageJsonLd(pathname) {
  const path = pathname.replace(/\/+$/, "") || "/";
  const graphs = [localBusinessJsonLd()];

  if (path === "/faq") {
    graphs.push(faqJsonLd());
  }

  if (path.startsWith("/blog/")) {
    const post = getBlogPostBySlug(path.slice("/blog/".length));
    if (post) {
      graphs.push({
        "@context": "https://schema.org",
        "@type": "BlogPosting",
        headline: post.title,
        datePublished: post.date,
        description: post.summary,
        image: `${SITE_URL}${post.image}`,
        url: `${SITE_URL}/blog/${post.slug}`,
        author: {
          "@type": "Organization",
          name: SITE_NAME,
        },
      });
    }
  }

  return graphs;
}
