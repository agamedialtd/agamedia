/**
 * Homepage FAQ (29 Dec 2026). Short answers only, and none of them promises a
 * policy the business has not agreed to: no response time, no fixed duration,
 * no figure, no maintenance contract. Where the honest answer is "it depends",
 * the answer says what it depends on and points to the next step.
 */
export type FaqItem = {
  id: string;
  question: string;
  answer: string;
};

export const faqItems: FaqItem[] = [
  {
    id: "what-we-do",
    question: "What does AGA Media do?",
    answer:
      "We help businesses with four kinds of work: entering the market credibly, building digital products, organising the systems behind the business, and getting found by the right customers. Strategy, design and technology are used together, so you deal with one partner instead of three.",
  },
  {
    id: "who-we-work-with",
    question: "What types of businesses do you work with?",
    answer:
      "Small and growing businesses, professional bodies and organisations. Recent work includes a membership voting platform, retail and beauty brands, a wedding planning platform and a church website. If your problem is commercial rather than purely technical, it is usually a fit.",
  },
  {
    id: "cost",
    question: "How much does a project cost?",
    answer:
      "It depends on scope. A simple website and a booking platform are different jobs, so we scope each project before quoting a figure. Nothing is charged before that conversation, and you get one clear price for the agreed scope.",
  },
  {
    id: "timeline",
    question: "How long does a project take?",
    answer:
      "It depends on how much has to be built. Before work starts you get a plan with dated stages, and you see each stage as it lands rather than waiting for one reveal at the end.",
  },
  {
    id: "existing",
    question: "Can you maintain or improve an existing website or system?",
    answer:
      "Yes. We often start by looking at what you already have. Sometimes the right answer is an improvement rather than a rebuild, and we will tell you which before you spend anything.",
  },
  {
    id: "ownership",
    question: "Who owns the completed work?",
    answer:
      "You do. The design, the code, the content and the accounts are handed to you when the project is complete, along with notes on how to run it or who to ask if you would rather we kept it running.",
  },
  {
    id: "after-enquiry",
    question: "What happens after I submit an enquiry?",
    answer:
      "We read it and reply by email or WhatsApp with either a question or a clear next step. If we are not the right fit for what you need, we will say so instead of taking the work anyway.",
  },
];
