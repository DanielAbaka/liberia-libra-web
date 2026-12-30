import { getBlogPostBySlug } from "./blogPosts.js";
import { findFreeEvent } from "./freeEvents.js";

export const SITE_URL = "https://www.libraincorporated.com";
export const SITE_NAME = "Liberia Libra Incorporated";
export const DEFAULT_OG_IMAGE = `${SITE_URL}/hero/slide-6.jpg`;

const DEFAULT_META = {
  title: `${SITE_NAME} | ICT, training, and media in Monrovia`,
  description:
    "Liberia Libra Incorporated offers ICT consultancy, media, desktop publishing, and ICT, vocational, and professional training on Caldwell Road, Monrovia.",
};

/** @type {Record<string, { title: string, description: string }>} */
export const PAGE_META = {
  "/": {
    title: `${SITE_NAME} | Driving Productivity & Innovation`,
    description:
      "Digital empowerment, vocational training, and technology solutions from Liberia Libra Incorporated in Monrovia, Liberia.",
  },
  "/about": {
    title: `About | ${SITE_NAME}`,
    description:
      "Meet the Liberia Libra team, training cohorts, and the mission behind our ICT, vocational, and professional programs.",
  },
  "/services": {
    title: `Services | ${SITE_NAME}`,
    description:
      "ICT consultancy, media consultancy, desktop publishing, and training programs from Liberia Libra Incorporated.",
  },
  "/training": {
    title: `Training programs | ${SITE_NAME}`,
    description:
      "ICT, vocational, and professional training tracks with curriculum, duration, and pre-enrollment at Liberia Libra.",
  },
  "/scholarship": {
    title: `Scholarships | ${SITE_NAME}`,
    description:
      "Scholarship awards that help eligible learners cover Liberia Libra training fees and materials.",
  },
  "/portfolio": {
    title: `Portfolio | ${SITE_NAME}`,
    description:
      "Documented Liberia Libra work across ICT, media coverage, desktop publishing, and internship placements.",
  },
  "/gallery": {
    title: `Gallery | ${SITE_NAME}`,
    description:
      "Photos from Liberia Libra ICT, vocational, and professional training sessions and cohorts.",
  },
  "/blog": {
    title: `Blog | ${SITE_NAME}`,
    description:
      "Student training activities and classroom updates from Liberia Libra ICT, vocational, and professional tracks.",
  },
  "/contact": {
    title: `Contact | ${SITE_NAME}`,
    description:
      "Contact Liberia Libra Incorporated adjacent Aminata Filling Station, Caldwell Road, Monrovia. Call, WhatsApp, or send a message.",
  },
  "/privacy": {
    title: `Privacy notice | ${SITE_NAME}`,
    description:
      "How Liberia Libra Incorporated collects and uses personal information submitted through this website.",
  },
  "/faq": {
    title: `FAQ | ${SITE_NAME}`,
    description:
      "Answers about Liberia Libra location, training fees, enrollment, scholarships, payment, and certificates.",
  },
  "/pay": {
    title: `How to pay | ${SITE_NAME}`,
    description:
      "Training payment steps, Access Bank accounts, Orange Money, Mobile Money, published fees, and office contact details for Liberia Libra Incorporated.",
  },
  "/terms": {
    title: `Enrollment terms | ${SITE_NAME}`,
    description:
      "Enrollment, fees, scholarships, completion, and certificate terms for Liberia Libra training.",
  },
  "/certificates": {
    title: `Certificate check | ${SITE_NAME}`,
    description:
      "Check a Liberia Libra certificate number or contact the office to confirm a graduate record.",
  },
  "/events": {
    title: `Libra FREE Event | ${SITE_NAME}`,
    description:
      "See upcoming free Liberia Libra events, register online, and receive a QR ticket after the office selects your application.",
  },
  "/events/verify": {
    title: `QR ticket verification | ${SITE_NAME}`,
    description:
      "Scan or enter a Libra FREE Event ticket number to check approval. The attendance officer marks entry with the event code.",
  },
  "/stats": {
    title: `Visitor stats | ${SITE_NAME}`,
    description: "Anonymous page-view counts for the Liberia Libra website.",
  },
};

export function getPageMeta(pathname) {
  const path = pathname.replace(/\/+$/, "") || "/";
  if (PAGE_META[path]) return PAGE_META[path];

  if (path.startsWith("/events/") && path !== "/events/verify") {
    const event = findFreeEvent(path.slice("/events/".length));
    if (event) {
      return {
        title: `${event.title} | ${SITE_NAME}`,
        description: event.summary || event.description,
      };
    }
    return {
      title: `Free event | ${SITE_NAME}`,
      description: PAGE_META["/events"].description,
    };
  }

  if (path.startsWith("/blog/")) {
    const post = getBlogPostBySlug(path.slice("/blog/".length));
    if (post) {
      return {
        title: `${post.title} | ${SITE_NAME}`,
        description: post.summary,
        image: `${SITE_URL}${post.image}`,
        type: "article",
      };
    }
  }

  return {
    title: `Page not found | ${SITE_NAME}`,
    description: DEFAULT_META.description,
  };
}
