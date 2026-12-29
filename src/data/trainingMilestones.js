/**
 * Program milestone paths and documented dated events.
 */

/** Next published cohort start for ICT, Vocational, and Professional tracks. */
export const NEXT_COHORT_START = {
  date: "2027-01-25",
  label: "January 25, 2027",
};

export const NEXT_COHORT_START_NOTE = `Next cohort start: ${NEXT_COHORT_START.label}.`;

export const PROGRAM_MILESTONE_PATHS = [
  {
    programId: "ict-track",
    title: "ICT Track",
    steps: [
      "Apply online or at the Libra office",
      "Admission team confirms by email or phone within 24 hours",
      "Pay registration (US$25) and 50% of course fees to start",
      "Complete 16 weeks / 32 training sessions",
      "Receive a certificate on completion",
    ],
  },
  {
    programId: "vocational-track",
    title: "Vocational Track",
    steps: [
      "Apply online or at the Libra office",
      "Admission team confirms by email or phone within 24 hours",
      "Pay registration (US$25) and 50% of course fees to start",
      "Complete 16 weeks / 48 training sessions",
      "Receive a certificate on completion",
    ],
  },
  {
    programId: "professional-track",
    title: "Professional Track",
    steps: [
      "Apply online or at the Libra office",
      "Admission team confirms by email or phone within 24 hours",
      "Pay registration (US$25) and 50% of course fees to start",
      "Complete 16 weeks / 32 training sessions",
      "Receive a certificate on completion",
    ],
  },
];

/**
 * Dated events already published by Liberia Libra.
 * @type {{ date: string, label: string, programTitle: string, programId: string }[]}
 */
export const DATED_PROGRAM_MILESTONES = [
  {
    date: "2025-06-07",
    label: "Free ICT Awareness Training",
    programTitle: "Free ICT Awareness Program",
    programId: "free-ict-awareness",
  },
];
