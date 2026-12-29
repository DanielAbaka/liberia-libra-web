import { TRAINING_PROGRAMS } from "./trainingPrograms.js";
import {
  MOBILE_MONEY_ACCOUNTS,
  OTHER_FEES,
  PAYMENT_ACCOUNTS,
} from "./informationSheet.js";
import { NEXT_COHORT_START } from "./trainingMilestones.js";

export const PAYMENT_STEPS = [
  {
    title: "Register interest",
    text: "Apply online or visit the Libra office. Submit pre-enrollment for the track you want.",
  },
  {
    title: "Wait for admission confirmation",
    text: "The Libra Admission team confirms by email or phone within 24 hours.",
  },
  {
    title: "Complete admission",
    text: "Visit the Libra office or complete admission remotely with the Admission team.",
  },
  {
    title: "Make the first payment",
    text: "Payment is required before classes begin. Registration is US$25. The first installment is 50% of course fees to start. Graduation and other activities are US$65.",
  },
  {
    title: "Receive a receipt and join classes",
    text: `After payment, receive a receipt, join Libra Learning groups, attend orientation, and start with the next cohort on ${NEXT_COHORT_START.label}.`,
  },
];

export const TRAINING_FEES = TRAINING_PROGRAMS.map((program) => ({
  id: program.id,
  title: program.title,
  cost: program.cost,
}));

export { MOBILE_MONEY_ACCOUNTS, OTHER_FEES, PAYMENT_ACCOUNTS };
