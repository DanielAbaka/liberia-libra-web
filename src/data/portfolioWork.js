/**
 * Documented Liberia Libra work shown on Portfolio.
 * Media partner engagements stay in partners.js.
 *
 * @typedef {{
 *   id: string,
 *   name: string,
 *   role: string,
 *   category: "ICT" | "Media" | "DTP",
 *   image?: string,
 *   url?: string,
 * }} PortfolioWorkItem
 * @type {PortfolioWorkItem[]}
 */
export const PORTFOLIO_WORK = [
  {
    id: "official-website",
    name: "Liberia Libra official website",
    category: "ICT",
    role: "Public website for services, training, scholarships, gallery, blog, and contact.",
    image: "/libra-logo.png",
    imageFit: "contain",
    url: "https://www.libraincorporated.com/",
  },
  {
    id: "free-ict-awareness",
    name: "Free ICT Awareness Program",
    category: "ICT",
    role: "Hands-on ICT awareness sessions at the Caldwell Road office, covering computer use, internet safety, and digital skills.",
    image: "/gallery/ict-track-cover.png",
  },
  {
    id: "ict-training-cohorts",
    name: "ICT training cohorts",
    category: "ICT",
    role: "Cohort-based ICT training through graduation, including Cohort 6 ICT students.",
    image: "/hero/slide-6.jpg",
  },
  {
    id: "training-certificates",
    name: "Training certificates and program materials",
    category: "DTP",
    role: "Certificate events and program materials from Liberia Libra training cohorts.",
    image: "/about/cohorts/cohort-6.jpg",
  },
  {
    id: "brand-materials",
    name: "Libra brand and outreach materials",
    category: "DTP",
    role: "Logo, program covers, and print-ready materials used for training, events, and public information.",
    image: "/libra-logo.png",
    imageFit: "contain",
  },
];
