export const BLOG_POSTS = [
  {
    id: "post-1",
    slug: "students-launched-first-team-website",
    track: "ICT Track",
    date: "Apr 2, 2026",
    title: "Students launched their first team website",
    image: "/gallery/ict-training-07.png",
    summary:
      "Learners completed a guided build sprint and published a responsive class showcase site with forms and content updates.",
    details:
      "This week focused on turning classroom wireframes into real pages. Students worked in pairs to publish a team website, then practiced content updates, image optimization, and form testing. Facilitators scored each team on accessibility basics, layout quality, and deployment readiness.",
  },
  {
    id: "post-2",
    slug: "garment-wiring-practical-assessment-day",
    track: "Vocational Track",
    date: "Mar 28, 2026",
    title: "Garment and wiring practical assessment day",
    image: "/gallery/cosmetology-training-09.png",
    summary:
      "Trainees presented stitched samples and demonstrated safe wiring installation checks during supervised lab stations.",
    details:
      "Both workshop pathways ran live practical stations. Garment trainees completed timed stitching and finishing tasks, while electrical trainees demonstrated safe circuit setup, testing, and handover notes. Instructors provided one-on-one feedback with corrective drills for the next lab cycle.",
  },
  {
    id: "post-3",
    track: "Professional Track",
    slug: "leadership-role-play-project-clinic",
    date: "Mar 20, 2026",
    title: "Leadership role-play and project clinic",
    image: "/gallery/ict-training-19.png",
    summary:
      "Participants practiced feedback conversations, scoped mini-project charters, and shared milestone plans with peer review.",
    details:
      "Participants rotated through leadership scenarios and ran a mini project clinic. Each learner drafted a charter, identified stakeholders, and set milestone checkpoints. The session ended with peer critique and action points for workplace application over the next two weeks.",
  },
  {
    id: "post-4",
    track: "ICT Track",
    slug: "digital-safety-lab-phishing-simulation",
    date: "Mar 10, 2026",
    title: "Digital safety lab and phishing simulation",
    image: "/gallery/ict-training-02.png",
    summary:
      "Students reviewed password hygiene, scam patterns, and email verification in a guided cyber awareness exercise.",
    details:
      "The class completed a hands-on security session where learners identified suspicious links, verified sender domains, and practiced account recovery workflows. Teams compared threat indicators and produced a checklist for safe day-to-day operations in schools and offices.",
  },
  {
    id: "post-5",
    track: "Vocational Track",
    slug: "pattern-drafting-clinic-quality-checks",
    date: "Mar 4, 2026",
    title: "Pattern drafting clinic and quality checks",
    image: "/gallery/cosmetology-training-14.png",
    summary:
      "Trainees drafted base patterns, cut sample pieces, and practiced finishing standards for customer-ready output.",
    details:
      "Instructors ran a full garment workflow from measurement sheets to stitch finishing. Learners rotated across stations for cutting precision, seam consistency, and quality inspection. Feedback focused on reducing rework and improving production speed safely.",
  },
  {
    id: "post-6",
    track: "Professional Track",
    slug: "stakeholder-mapping-meeting-facilitation",
    date: "Feb 26, 2026",
    title: "Stakeholder mapping and meeting facilitation",
    image: "/gallery/ict-training-27.png",
    summary:
      "Participants mapped stakeholder influence and practiced running focused team meetings with clear decisions.",
    details:
      "The workshop covered stakeholder identification, communication channels, and action tracking. Participants then facilitated short mock meetings using agendas, time-boxing, and follow-up notes to strengthen leadership and accountability in active projects.",
  },
  {
    id: "post-7",
    track: "ICT Track",
    slug: "spreadsheet-dashboards-small-teams",
    date: "Feb 18, 2026",
    title: "Spreadsheet dashboards for small teams",
    image: "/gallery/ict-training-22.png",
    summary:
      "Learners built simple dashboards for attendance, costs, and progress tracking using practical spreadsheet formulas.",
    details:
      "Students used tables, conditional formatting, and chart basics to transform raw records into visual summaries. Sessions emphasized data accuracy, sharing permissions, and version control habits so teams can report status quickly and reliably.",
  },
  {
    id: "post-8",
    track: "Vocational Track",
    slug: "electrical-load-planning-circuit-testing",
    date: "Feb 12, 2026",
    title: "Electrical load planning and circuit testing",
    image: "/gallery/general-catering-training-16.png",
    summary:
      "The cohort practiced circuit load estimation and safe test procedures with supervised bench exercises.",
    details:
      "In this practical block, trainees read wiring diagrams, allocated load safely, and validated outcomes with continuity and voltage checks. Trainers reinforced PPE compliance, tool handling, and documented handover notes for every test case.",
  },
  {
    id: "post-9",
    track: "Professional Track",
    slug: "project-scope-breakdown-risk-logs",
    date: "Feb 5, 2026",
    title: "Project scope breakdown and risk logs",
    image: "/gallery/ict-training-32.png",
    summary:
      "Participants converted broad goals into task breakdowns and established lightweight risk and change logs.",
    details:
      "The class translated initiative goals into clear scope boundaries, deliverables, and dependencies. Teams then created starter risk registers, assigned owners, and rehearsed escalation steps to keep timelines realistic and stakeholders aligned.",
  },
];

/**
 * @param {string} slug
 */
export function getBlogPostBySlug(slug) {
  const key = String(slug || "").trim();
  if (!key) return null;
  return BLOG_POSTS.find((post) => post.slug === key) || null;
}

/**
 * @param {{ slug: string }} post
 */
export function blogPostPath(post) {
  return `/blog/${post.slug}`;
}
