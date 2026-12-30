/**
 * On-site assistant grounded in the official Liberia Libra information sheet
 * and published site facts. Answers stay local in the visitor’s browser.
 */

import { COMPANY_CONTACT } from "../data/companyContact.js";
import {
  ENROLLMENT_PERIOD,
  ENROLLMENT_PROCESS,
  ENROLLMENT_REQUIREMENTS,
  MOBILE_MONEY_ACCOUNTS,
  OTHER_FEES,
  PAYMENT_ACCOUNTS,
  PROGRAM_EXPECTATIONS,
  SCHEDULE_NOTE,
  TRAINING_SCHEDULES,
} from "../data/informationSheet.js";
import { SERVICES_CATALOG } from "../data/servicesCatalog.js";
import {
  ICT_TRACK_COURSES_BY_LEVEL,
  PROFESSIONAL_TRACK_COURSES,
  TRAINING_PROGRAMS,
  VOCATIONAL_TRACK_COURSES,
} from "../data/trainingPrograms.js";
import { NEXT_COHORT_START } from "../data/trainingMilestones.js";

const ADDRESS = `${COMPANY_CONTACT.addressLine1}, ${COMPANY_CONTACT.addressLine2}`;
const GRADUATION_FEE = OTHER_FEES[0]?.amount || "US$65";

const COURSE_ALIASES = [
  { match: ["computer fundamental", "office productivity", "microsoft office", "ms office"], course: "Computer Fundamentals & Office Productivity", track: "ICT Track", level: "Beginner" },
  { match: ["introduction to programming", "intro to programming", "programming basics"], course: "Introduction to Programming", track: "ICT Track", level: "Beginner" },
  { match: ["graphics design fundamental", "graphic design fundamental", "graphics design basics"], course: "Graphics Design Fundamentals", track: "ICT Track", level: "Beginner" },
  { match: ["networking basics", "computer networking basics"], course: "Computer Networking Basics", track: "ICT Track", level: "Beginner" },
  { match: ["cybersecurity fundamental", "cyber security fundamental"], course: "Cybersecurity Fundamentals", track: "ICT Track", level: "Beginner" },
  { match: ["data modeling", "access basics"], course: "Data Modeling & Access Basics", track: "ICT Track", level: "Beginner" },
  { match: ["web design", "html", "css"], course: "Web Design Fundamentals (HTML & CSS)", track: "ICT Track", level: "Beginner" },
  { match: ["digital marketing basics"], course: "Digital Marketing Basics", track: "ICT Track", level: "Beginner" },
  { match: ["video editing fundamental"], course: "Video Editing Fundamentals", track: "ICT Track", level: "Beginner" },
  { match: ["ai basics", "introduction to artificial intelligence", "intro to ai"], course: "Introduction to Artificial Intelligence (AI Basics)", track: "ICT Track", level: "Beginner" },
  { match: ["intermediate office", "data management"], course: "Intermediate Office Productivity & Data Management", track: "ICT Track", level: "Intermediate" },
  { match: ["python", "javascript", "programming with python"], course: "Programming with Python or JavaScript", track: "ICT Track", level: "Intermediate" },
  { match: ["advanced graphics", "branding"], course: "Advanced Graphics Design & Branding", track: "ICT Track", level: "Intermediate" },
  { match: ["routing", "switching"], course: "Computer Networking (Routing & Switching Basics)", track: "ICT Track", level: "Intermediate" },
  { match: ["cybersecurity operations", "threat management"], course: "Cybersecurity Operations & Threat Management", track: "ICT Track", level: "Intermediate" },
  { match: ["database design", "advanced access", "sql"], course: "Database Design & Advanced Access & SQL", track: "ICT Track", level: "Intermediate" },
  { match: ["frontend", "front end", "web development"], course: "Web Development (Frontend Development)", track: "ICT Track", level: "Intermediate" },
  { match: ["digital marketing strategy"], course: "Digital Marketing Strategy & Analytics", track: "ICT Track", level: "Intermediate" },
  { match: ["motion graphics", "professional video"], course: "Professional Video Editing & Motion Graphics", track: "ICT Track", level: "Intermediate" },
  { match: ["data analysis", "visualization"], course: "Data Analysis & Visualization", track: "ICT Track", level: "Intermediate" },
  { match: ["software development", "advanced programming"], course: "Advanced Programming & Software Development", track: "ICT Track", level: "Advanced" },
  { match: ["full stack", "full-stack"], course: "Full-Stack Web Application Development", track: "ICT Track", level: "Advanced" },
  { match: ["network engineering", "infrastructure"], course: "Network Engineering & Infrastructure Management", track: "ICT Track", level: "Advanced" },
  { match: ["ethical hacking", "advanced cybersecurity"], course: "Advanced Cybersecurity & Ethical Hacking", track: "ICT Track", level: "Advanced" },
  { match: ["data engineering"], course: "Data Engineering & Advanced SQL Optimization", track: "ICT Track", level: "Advanced" },
  { match: ["cloud computing", "devops"], course: "Cloud Computing & DevOps Practices", track: "ICT Track", level: "Advanced" },
  { match: ["machine learning"], course: "Artificial Intelligence & Machine Learning", track: "ICT Track", level: "Advanced" },
  { match: ["business intelligence", "advanced data analytics"], course: "Advanced Data Analytics & Business Intelligence", track: "ICT Track", level: "Advanced" },
  { match: ["ui ux", "ui/ux", "product design"], course: "UI/UX Design & Product Design", track: "ICT Track", level: "Advanced" },
  { match: ["it project management", "digital transformation"], course: "IT Project Management & Digital Transformation", track: "ICT Track", level: "Advanced" },
  { match: ["cosmetology", "beauty therapy", "beauty"], course: "Cosmetology & Beauty Therapy", track: "Vocational Track" },
  { match: ["interior decoration", "space styling", "interior"], course: "Interior Decoration & Space Styling", track: "Vocational Track" },
  { match: ["pastry", "catering", "general catering"], course: "Pastry & General Catering Services", track: "Vocational Track" },
  { match: ["fashion design", "garment making", "garment"], course: "Fashion Design & Garment Making", track: "Vocational Track" },
  { match: ["tailoring", "textile"], course: "Tailoring & Textile Production", track: "Vocational Track" },
  { match: ["photography", "videography"], course: "Photography & Videography", track: "Vocational Track" },
  { match: ["shoe making", "leather"], course: "Shoe Making & Leather Works", track: "Vocational Track" },
  { match: ["soap making", "tie dye", "tiedie", "tie-dye"], course: "Soap Making & TieDie Making", track: "Vocational Track" },
  { match: ["customer service"], course: "Digital Customer Service & Communication Skills", track: "Professional Track" },
  { match: ["entrepreneurship", "business development"], course: "Digital Entrepreneurship & Business Development Skills", track: "Professional Track" },
  { match: ["job readiness", "employability"], course: "Digital Job Readiness & Employability Skills", track: "Professional Track" },
  { match: ["project management fundamental"], course: "Digital Project Management Fundamentals", track: "Professional Track" },
  { match: ["digital literacy"], course: "Digital Literacy for Professionals", track: "Professional Track" },
  { match: ["leadership", "team management"], course: "Digital Leadership & Team Management Skills", track: "Professional Track" },
  { match: ["time management", "workplace productivity"], course: "Digital Time Management & Workplace Productivity", track: "Professional Track" },
  { match: ["financial literacy", "budgeting"], course: "Digital Financial Literacy & Budgeting Skills", track: "Professional Track" },
  { match: ["public speaking", "presentation"], course: "Public Speaking & Presentation Skills", track: "Professional Track" },
  { match: ["workplace ethics", "professional conduct"], course: "Workplace Ethics & Professional Conduct", track: "Professional Track" },
];

function normalize(text) {
  return String(text || "")
    .toLowerCase()
    .replace(/[’']/g, "")
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9$+./\s-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function hasPhrase(q, phrases) {
  return phrases.some((phrase) => q.includes(phrase));
}

function hasWord(q, word) {
  const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`(?:^|\\s)${escaped}(?:\\s|$)`).test(` ${q} `);
}

function detectTrack(q) {
  if (hasPhrase(q, ["ict", "computer", "programming", "coding", "cyber", "web design", "beginner ict", "category b", "category i", "category a"])) {
    if (hasPhrase(q, ["vocational", "cosmetology", "catering"])) return null;
    return "ict";
  }
  if (hasPhrase(q, ["vocational", "cosmetology", "catering", "garment", "tailoring", "soap", "interior decoration", "shoe making"])) {
    return "vocational";
  }
  if (hasPhrase(q, ["professional", "leadership", "employability", "public speaking", "job readiness"])) {
    return "professional";
  }
  return null;
}

function detectIctLevel(q) {
  if (hasPhrase(q, ["beginner", "category b", "level b", "b beginner", "ict b"])) {
    if (hasPhrase(q, ["intermediate", "advanced"])) return null;
    return "beginner";
  }
  if (hasPhrase(q, ["intermediate", "category i", "level i", " i level"])) return "intermediate";
  if (hasPhrase(q, ["advanced", "category a", "level a", " a level"])) return "advanced";
  return null;
}

function findCourse(q) {
  let best = null;
  let bestLen = 0;
  for (const item of COURSE_ALIASES) {
    for (const alias of item.match) {
      if (q.includes(alias) && alias.length > bestLen) {
        best = item;
        bestLen = alias.length;
      }
    }
  }
  if (best) return best;

  const all = [
    ...ICT_TRACK_COURSES_BY_LEVEL.beginner.map((course) => ({ course, track: "ICT Track", level: "Beginner" })),
    ...ICT_TRACK_COURSES_BY_LEVEL.intermediate.map((course) => ({ course, track: "ICT Track", level: "Intermediate" })),
    ...ICT_TRACK_COURSES_BY_LEVEL.advanced.map((course) => ({ course, track: "ICT Track", level: "Advanced" })),
    ...VOCATIONAL_TRACK_COURSES.map((course) => ({ course, track: "Vocational Track" })),
    ...PROFESSIONAL_TRACK_COURSES.map((course) => ({ course, track: "Professional Track" })),
  ];
  for (const item of all) {
    const name = normalize(item.course);
    if (name.length > 8 && q.includes(name)) return item;
  }
  return null;
}

function listLines(items) {
  return items.map((item) => `• ${item}`).join("\n");
}

function paymentText() {
  const banks = PAYMENT_ACCOUNTS.map(
    (account) =>
      `• ${account.bank} ${account.currency}: ${account.accountNumber} (${account.accountName})`
  ).join("\n");
  const mobile = MOBILE_MONEY_ACCOUNTS.map(
    (account) => `• ${account.provider}: ${account.display}`
  ).join("\n");
  return `Pay before classes begin.\n\nBank accounts:\n${banks}\n\nMobile money:\n${mobile}\n\nYou can also pay in person at the Libra office. Registration is US$25. The first installment is 50% of course fees to start. Graduation and other activities are ${GRADUATION_FEE}.`;
}

function feesText(track, level) {
  if (track === "ict" && level === "beginner") {
    return `ICT Beginner (Category B): registration US$25, course fee US$60. First installment is 50% of the course fee to start. Graduation and other activities are ${GRADUATION_FEE}.`;
  }
  if (track === "ict" && level === "intermediate") {
    return `ICT Intermediate (Category I): registration US$25, course fee US$75. First installment is 50% of the course fee to start. Graduation and other activities are ${GRADUATION_FEE}.`;
  }
  if (track === "ict" && level === "advanced") {
    return `ICT Advanced (Category A): registration US$25, course fee US$90. First installment is 50% of the course fee to start. Graduation and other activities are ${GRADUATION_FEE}.`;
  }
  if (track === "ict") {
    return `ICT fees: registration US$25. Course fees are US$60 beginner, US$75 intermediate, and US$90 advanced. First installment is 50% of course fees to start. Graduation and other activities are ${GRADUATION_FEE}.`;
  }
  if (track === "vocational") {
    return `Vocational Certificate: registration US$25, course fee US$80. Duration is 16 weeks / 48 training sessions. First installment is 50% of course fees to start. Graduation and other activities are ${GRADUATION_FEE}.`;
  }
  if (track === "professional") {
    return `Professional Certificate: registration US$25, course fee US$150. Duration is 16 weeks / 32 training sessions. First installment is 50% of course fees to start. Graduation and other activities are ${GRADUATION_FEE}.`;
  }
  return `Registration is US$25 for every track.\n\nICT: US$60 beginner, US$75 intermediate, US$90 advanced.\nVocational: US$80.\nProfessional: US$150.\n\nThe first installment is 50% of course fees to start. Graduation and other activities are ${GRADUATION_FEE}.`;
}

function coursesText(track, level) {
  if (track === "ict" && level === "beginner") {
    return `ICT Beginner courses:\n${listLines(ICT_TRACK_COURSES_BY_LEVEL.beginner)}`;
  }
  if (track === "ict" && level === "intermediate") {
    return `ICT Intermediate courses:\n${listLines(ICT_TRACK_COURSES_BY_LEVEL.intermediate)}`;
  }
  if (track === "ict" && level === "advanced") {
    return `ICT Advanced courses:\n${listLines(ICT_TRACK_COURSES_BY_LEVEL.advanced)}`;
  }
  if (track === "ict") {
    return `ICT Track courses:\n\nBeginner:\n${listLines(ICT_TRACK_COURSES_BY_LEVEL.beginner)}\n\nIntermediate:\n${listLines(ICT_TRACK_COURSES_BY_LEVEL.intermediate)}\n\nAdvanced:\n${listLines(ICT_TRACK_COURSES_BY_LEVEL.advanced)}`;
  }
  if (track === "vocational") {
    return `Vocational Track courses:\n${listLines(VOCATIONAL_TRACK_COURSES)}`;
  }
  if (track === "professional") {
    return `Professional Track courses:\n${listLines(PROFESSIONAL_TRACK_COURSES)}`;
  }
  return `Liberia Libra offers three tracks:\n• ICT Track — beginner, intermediate, and advanced computer courses\n• Vocational Track — ${VOCATIONAL_TRACK_COURSES.join(", ")}\n• Professional Track — workplace and digital professional skills\n\nOpen Training to view a track and register interest.`;
}

function scheduleText(track) {
  const ict = TRAINING_PROGRAMS.find((p) => p.id === "ict-track");
  const vocational = TRAINING_PROGRAMS.find((p) => p.id === "vocational-track");
  const professional = TRAINING_PROGRAMS.find((p) => p.id === "professional-track");
  if (track === "ict") {
    return `ICT Track: ${ict.durationBlock.headline}. ${ict.durationBlock.summary}`;
  }
  if (track === "vocational") {
    return `Vocational Track: ${vocational.durationBlock.headline}. ${vocational.durationBlock.summary}`;
  }
  if (track === "professional") {
    return `Professional Track: ${professional.durationBlock.headline}. ${professional.durationBlock.summary}`;
  }
  return `${TRAINING_SCHEDULES.map((row) => `• ${row.program}: ${row.hours}`).join("\n")}\n\n${SCHEDULE_NOTE} ${ENROLLMENT_PERIOD} Next cohort start: ${NEXT_COHORT_START.label}.`;
}

function requirementsText() {
  return ENROLLMENT_REQUIREMENTS.map(
    (row) => `• ${row.program} (${row.category}): ${row.minimum}`
  ).join("\n");
}

function enrollText() {
  return `${ENROLLMENT_PROCESS.map((step, i) => `${i + 1}. ${step}`).join("\n")}\n\n${ENROLLMENT_PERIOD} Next cohort start: ${NEXT_COHORT_START.label}.`;
}

function contactText() {
  return `Office: ${ADDRESS}.\nHours: ${COMPANY_CONTACT.hoursDisplay}.\nPhone: ${COMPANY_CONTACT.phoneDisplay}.\nWhatsApp: ${COMPANY_CONTACT.phones[0].display}.\nEmail: ${COMPANY_CONTACT.email}.`;
}

function servicesText() {
  return SERVICES_CATALOG.filter((item) => item.id !== "training")
    .map((item) => `• ${item.title}: ${item.summary}`)
    .join("\n");
}

function reply(intent, text, link, extra = {}) {
  return { intent, text, link, ...extra };
}

/**
 * @param {string} question
 * @param {{ lastIntent?: string, lastTrack?: string | null, lastLevel?: string | null }} [context]
 */
export function answerLibraQuestion(question, context = {}) {
  return withRelatedFacts(resolveLibraQuestion(question, context), question);
}

function resolveLibraQuestion(question, context = {}) {
  const q = normalize(question);
  if (!q) {
    return reply(
      "empty",
      "Ask about fees, courses, payment, location, office hours, or how to enroll."
    );
  }

  if (hasPhrase(q, ["hello", "hi ", "hi,", "good morning", "good afternoon", "good evening", "hey"]) || q === "hi" || q === "hey") {
    return reply(
      "greeting",
      "Hello. I can answer from the official Liberia Libra information sheet. Ask about training fees, courses, payment, enrollment, location, or contact details."
    );
  }

  if (hasPhrase(q, ["thank", "thanks"])) {
    return reply("thanks", "You are welcome. Ask another question, or use Contact if you need the office.");
  }

  const course = findCourse(q);
  const track = detectTrack(q) || context.lastTrack || null;
  const level = detectIctLevel(q) || (track === "ict" ? context.lastLevel : null) || null;
  const askingFee = hasPhrase(q, ["how much", "fee", "fees", "cost", "price", "tuition", "charge", "pay for", "registration", "installment", "graduation"]);
  const askingPay = hasPhrase(q, ["how do i pay", "how to pay", "i want to pay", "want to pay", "payment", "account number", "bank", "access bank", "orange money", "mobile money", "momo", "usd account", "lrd", "dollar account"]) || hasWord(q, "pay");
  const askingCourse = hasPhrase(q, ["course", "courses", "curriculum", "subject", "subjects", "what do you teach", "program list", "offer"]);
  const askingSchedule = hasPhrase(q, ["how long", "duration", "week", "session", "schedule", "hours per week", "how many hours", "in person", "online"]);
  const askingStart = hasPhrase(q, ["when", "start", "cohort", "intake", "begin class", "next class", "january"]);
  const askingEnroll = hasPhrase(q, ["enroll", "enrol", "register", "admission", "apply", "application", "pre enrollment", "pre-enrollment", "how do i join"]);
  const askingLocation = hasPhrase(q, ["where", "location", "address", "office", "map", "aminata", "caldwell", "find you", "located"]);
  const askingHours = hasPhrase(q, ["office hour", "opening", "open time", "what time", "hours"]);
  const askingContact = hasPhrase(q, ["phone", "call", "whatsapp", "email", "contact", "number"]);
  const askingLaptop = hasPhrase(q, ["laptop", "computer required", "bring a computer"]);
  const askingRequirement = hasPhrase(q, ["requirement", "qualify", "eligible", "who can", "high school", "diploma"]);
  const askingScholarship = hasPhrase(q, ["scholarship", "sponsor", "donor", "award"]);
  const askingCertificate = hasPhrase(q, ["certificate", "verify", "graduate"]);
  const askingService = hasPhrase(q, ["quote", "consult", "consultancy", "desktop publishing", "dtp", "media service", "ict service"]);
  const askingSheet = hasPhrase(q, ["information sheet", "brochure", "pdf", "download"]);
  const askingFreeEvent = hasPhrase(q, ["free event", "libra free", "qr ticket", "event ticket", "upcoming event"]);
  const askingFree = hasPhrase(q, ["free training", "free ict", "free class"]);
  const askingExpect = hasPhrase(q, ["expectation", "attendance", "rule"]);

  if (course && !askingFee && !askingPay) {
    const levelBit = course.level ? ` ${course.level} level.` : "";
    return reply(
      "course",
      `${course.course} is offered on the ${course.track}.${levelBit} Open Training, choose that track, and submit pre-enrollment. The next cohort starts ${NEXT_COHORT_START.label}.`,
      { to: "/training", label: "Open training" },
      { lastTrack: course.track.startsWith("ICT") ? "ict" : course.track.startsWith("Vocational") ? "vocational" : "professional", lastLevel: course.level ? course.level.toLowerCase() : null }
    );
  }

  if (askingPay && !askingFee) {
    return reply("pay", paymentText(), { to: "/pay", label: "How to pay" }, { lastTrack: track, lastLevel: level });
  }

  if (askingFee) {
    const detectedLevel = detectIctLevel(q);
    const feeTrack =
      detectTrack(q) ||
      (course
        ? course.track.startsWith("ICT")
          ? "ict"
          : course.track.startsWith("Vocational")
            ? "vocational"
            : "professional"
        : detectedLevel
          ? "ict"
          : track);
    const feeLevel = detectedLevel || (feeTrack === "ict" ? level : null);
    return reply("fees", feesText(feeTrack, feeLevel), { to: "/pay", label: "How to pay" }, { lastTrack: feeTrack, lastLevel: feeLevel });
  }

  if (askingLaptop) {
    return reply(
      "laptop",
      "Computer-related courses require a personal laptop, except Category B-Beginner Level. Online courses use the Libra Virtual Learning Environment.",
      { to: "/training", label: "Program expectations" }
    );
  }

  if (askingRequirement) {
    return reply("requirements", requirementsText(), { to: "/training", label: "Training requirements" });
  }

  if (askingHours && !askingSchedule) {
    return reply("hours", `Office hours are ${COMPANY_CONTACT.hoursDisplay}.`, { to: "/contact", label: "Contact us" });
  }

  if (askingLocation) {
    return reply(
      "location",
      `The office is adjacent Aminata Filling Station, Caldwell Road, Monrovia, Liberia.`,
      { to: "/contact", label: "Open contact and map" }
    );
  }

  if (askingContact) {
    return reply("contact", contactText(), { to: "/contact", label: "Contact page" });
  }

  if (askingStart && !askingSchedule) {
    return reply(
      "start",
      `${ENROLLMENT_PERIOD} The next cohort for ICT, Vocational, and Professional tracks starts ${NEXT_COHORT_START.label}.`,
      { to: "/training", label: "Training calendar" }
    );
  }

  if (askingEnroll) {
    return reply("enroll", enrollText(), { to: "/training", label: "Register interest" }, { lastTrack: track, lastLevel: level });
  }

  if (askingSchedule) {
    return reply("schedule", scheduleText(detectTrack(q) || track), { to: "/training", label: "Training schedule" }, { lastTrack: track, lastLevel: level });
  }

  if (askingCourse || hasPhrase(q, ["ict track", "vocational track", "professional track", "training program", "what training"])) {
    const courseTrack = detectTrack(q) || track;
    const courseLevel = detectIctLevel(q) || (courseTrack === "ict" ? level : null);
    return reply("courses", coursesText(courseTrack, courseLevel), { to: "/training", label: "View training programs" }, { lastTrack: courseTrack, lastLevel: courseLevel });
  }

  if (askingScholarship) {
    return reply(
      "scholarship",
      "Limited scholarship awards help cover training fees and materials for eligible learners. Review the donors, then submit a scholarship application. An application does not guarantee an award.",
      { to: "/scholarship", label: "Scholarship page" }
    );
  }

  if (askingCertificate) {
    return reply(
      "certificate",
      "Use the certificate check page and enter the certificate number. If no public record is found, contact the office with the graduate’s name, program, and cohort so we can confirm.",
      { to: "/certificates", label: "Check a certificate" }
    );
  }

  if (askingService) {
    return reply(
      "services",
      `Liberia Libra provides ICT consultancy, media consultancy, and desktop publishing.\n\n${servicesText()}\n\nOpen Services to request a quote, or send a message on the Contact page.`,
      { to: "/services", label: "View services" }
    );
  }

  if (askingSheet) {
    return reply(
      "sheet",
      "You can download the official Liberia Libra information sheet from the Training page. It lists programs, fees, enrollment, payment options, and services.",
      { to: "/training", label: "Open training" }
    );
  }

  if (askingFreeEvent) {
    return reply(
      "free-event",
      "Open Libra FREE Event to see upcoming free events and register. The office reviews applications. Selected participants receive an email with the ticket number and QR code. Arrive 30 minutes before the event time to check in. After the check-in time, entry is not allowed.",
      { to: "/events", label: "View free events" }
    );
  }

  if (askingFree) {
    return reply(
      "free",
      "Yes. Liberia Libra also offers free training programs that teach essential technology skills. See Training for current tracks, or contact the office for the next free session.",
      { to: "/training", label: "Training programs" }
    );
  }

  if (askingExpect) {
    return reply("expectations", listLines(PROGRAM_EXPECTATIONS), { to: "/training", label: "Program expectations" });
  }

  if (hasPhrase(q, ["who are you", "about libra", "what is libra", "liberia libra"])) {
    return reply(
      "about",
      `${COMPANY_CONTACT.legalName} provides ICT, media, and desktop publishing services, plus ICT, Vocational, and Professional training. Tagline: ${COMPANY_CONTACT.tagline}. Office: ${ADDRESS}.`,
      { to: "/about", label: "About us" }
    );
  }

  if (context.lastIntent === "courses" && (q === "fees" || q === "how much" || q === "cost")) {
    return reply("fees", feesText(context.lastTrack, context.lastLevel), { to: "/pay", label: "How to pay" });
  }

  if (detectTrack(q) && q.split(" ").length <= 4) {
    const onlyTrack = detectTrack(q);
    return reply(
      "courses",
      `${coursesText(onlyTrack, detectIctLevel(q))}\n\n${feesText(onlyTrack, detectIctLevel(q))}`,
      { to: "/training", label: "View training programs" },
      { lastTrack: onlyTrack, lastLevel: detectIctLevel(q) }
    );
  }

  return reply(
    "fallback",
    "I can answer from the official information sheet: fees, courses, duration, enrollment, payment accounts, location, hours, and contact details. Try “How much is ICT beginner?” or “Where is the office?” If you need a person, use Contact, WhatsApp, or email.",
    { to: "/contact", label: "Contact us" }
  );
}

function withRelatedFacts(answer, question) {
  const q = normalize(question);
  const extras = [];
  if (answer.intent !== "laptop" && hasPhrase(q, ["laptop", "computer required", "bring a computer"])) {
    extras.push(
      "Computer-related courses require a personal laptop, except Category B-Beginner Level."
    );
  }
  if (answer.intent !== "start" && hasPhrase(q, ["next cohort", "when does", "when do", "start date"])) {
    extras.push(`The next cohort starts ${NEXT_COHORT_START.label}.`);
  }
  if (answer.intent !== "location" && hasPhrase(q, ["where is the office", "office location", "your address"])) {
    extras.push("The office is adjacent Aminata Filling Station, Caldwell Road, Monrovia, Liberia.");
  }
  if (answer.intent !== "pay" && hasPhrase(q, ["orange money", "mobile money", "account number", "how do i pay", "how to pay"])) {
    extras.push(
      "Pay with Access Bank USD 03212011444-36, Access Bank LRD 03211024084-77, Orange Money +231 779 847 294, or Mobile Money +231 887 475 124."
    );
  }
  if (!extras.length) return answer;
  return { ...answer, text: `${answer.text}\n\n${extras.join(" ")}` };
}

export const LIBRA_AGENT_SUGGESTIONS = [
  "How much is ICT beginner?",
  "Where is the office?",
  "How do I pay?",
  "When does the next cohort start?",
  "What vocational courses do you offer?",
];
