// Typed copy for the presale landing. English only.
// Status in SHIPPED / NEXT is taken from the code on this branch:
//   app/(app)/{dashboard,workouts,exercises,metrics,programs}, features/onboarding,
//   features/settings. AI coach exists but is behind the disabled `ai-coaching`
//   flag in config/feature-flags.json, so it is listed as "coming".

export type Plan = "founding" | "monthly";

export const HERO = {
  badge: "Founding spots open · built solo, in the open",
  title: ["Log every set.", "Follow a real program."],
  subtitle:
    "Repwise is a workout tracker for lifters who want a proper program, not a blank page. Pick a science-backed split, log sets, reps and load, and see your progress.",
  audience: "For people who lift 3–5 days a week and are tired of spreadsheets and notes apps.",
  founding:
    "Founding member = you back it early. $49 once, lifetime access, and the price stays locked.",
  primaryCta: "Get founding access — $49",
  secondaryCta: "Or join the waitlist",
  accountNote: "Create your account, then checkout.",
} as const;

export const PREVIEW = {
  caption: "Stylised preview of the set logger — not a real screenshot.",
  exercise: "Back squat",
  target: "4 sets · 6 reps",
  chips: ["RPE 8", "Rest 90 s"],
  progress: "Sets logged",
  rows: [
    { n: 1, load: "90 kg", reps: "6", done: true },
    { n: 2, load: "95 kg", reps: "6", done: true },
    { n: 3, load: "100 kg", reps: "6", done: false },
    { n: 4, load: "100 kg", reps: "6", done: false },
  ],
} as const;

export const MARQUEE = ["Full body", "Upper / lower", "Push pull legs", "Sets", "Reps", "Load", "RPE", "Rest"] as const;

export type FeatureStatus = "shipped" | "next" | "coming";

export type FeatureIcon = "log" | "library" | "programs" | "metrics" | "mobile" | "coach";

export const FEATURES: { title: string; body: string; status: FeatureStatus; icon: FeatureIcon }[] = [
  {
    title: "Workout and set logging",
    icon: "log",
    body: "Log sets, reps and load for each exercise, see the target RPE and rest, and review your workout history.",
    status: "shipped",
  },
  {
    title: "Exercise library",
    icon: "library",
    body: "Search by muscle group and equipment, with alternatives when something does not suit you. Works in English and Russian.",
    status: "shipped",
  },
  {
    title: "Training programs",
    icon: "programs",
    body: "Pick a structure such as full body, upper/lower or push/pull/legs, and switch programs when your needs change.",
    status: "shipped",
  },
  {
    title: "Body metrics",
    icon: "metrics",
    body: "Track bodyweight, body fat and muscle mass alongside your training.",
    status: "shipped",
  },
  {
    title: "Mobile app",
    icon: "mobile",
    body: "A native app for iOS and Android is in progress. Founding members get it as it ships.",
    status: "next",
  },
  {
    title: "AI coach",
    icon: "coach",
    body: "Personalised workout suggestions. Built, but switched off until it is good enough to ship.",
    status: "coming",
  },
];

export const STATUS_LABEL: Record<FeatureStatus, string> = {
  shipped: "Available now",
  next: "In progress",
  coming: "Coming",
};

export const PRICING = {
  title: "Pick how you want in",
  subtitle:
    "Repwise is mid-development. You are backing it early, not buying a finished product.",
  plans: [
    {
      id: "founding" as Plan,
      eyebrow: "Founding member",
      price: "$49",
      cadence: "one-time",
      highlight: true,
      badge: "Best value",
      features: [
        "Lifetime access, no subscription",
        "Every feature on the roadmap, as it ships",
        "Direct line to the builder for feedback and requests",
        "Price locked forever — public price will be higher",
      ],
      cta: "Get founding access",
    },
    {
      id: "monthly" as Plan,
      eyebrow: "Monthly",
      price: "$9",
      cadence: "/month",
      highlight: false,
      badge: null,
      features: [
        "Full access to Repwise while subscribed",
        "Every feature on the roadmap, as it ships",
        "Pay month to month",
      ],
      cta: "Start monthly",
    },
  ],
  note: "Create your account, then checkout. Full refund any time before public launch. Prices include VAT where applicable.",
};

export const REFUND = {
  title: "Full refund any time before public launch",
  body: "If it is not for you, ask and you get your money back.",
};

export const FAQ: { q: string; a: string }[] = [
  {
    q: "Can I get a refund?",
    a: "Yes. Full refund any time before public launch if it is not for you.",
  },
  {
    q: "What happens after I pay?",
    a: "You create your account, then check out, and your access is tied to that account. New features reach you as they ship.",
  },
  {
    q: "What does lifetime mean?",
    a: "Pay $49 once and you keep access to Repwise with no subscription, including every feature on the roadmap as it ships. Your price is locked; the public price will be higher.",
  },
  {
    q: "Which platforms does it run on?",
    a: "The web app works today in any modern browser, on desktop and phone. The mobile app is in progress.",
  },
  {
    q: "Is the app finished?",
    a: "No. Workout logging, the exercise library, programs and body metrics work today. Other things are still being built, and the list above is honest about which is which.",
  },
];

export const BUILDER = {
  title: "Built by one person",
  body: "Repwise is being built solo, in the open. No investors, no hype — just a working app and honest progress updates.",
};

export const WAITLIST = {
  title: "Not ready to pay? Get notified.",
  body: "Leave your email and I will tell you when early access opens. No spam.",
  label: "Email address",
  submit: "Join waitlist",
  loading: "Joining…",
  done: "You're on the list — I'll email you the moment early access opens.",
  error: "Something went wrong — try again in a moment.",
  limited: "Too many tries — wait a minute and try again.",
};

/** Replaces the buying copy while the `presale-checkout` flag is off. */
export const PRELAUNCH = {
  badge: "Founding access opens soon · built solo, in the open",
  primaryCta: "Join the waitlist",
  secondaryCta: "See pricing",
  note: "Checkout is not open yet. Leave your email to hear first.",
  planCta: "Notify me when it opens",
  pricingNote: "Checkout is not open yet, so nothing is charged. Leave your email and I will tell you when it opens. Prices include VAT where applicable.",
  waitlistTitle: "Be first to know when it opens",
  faqAfterPay: {
    q: "When can I buy?",
    a: "Checkout is not open yet. Join the waitlist and I will email you when it opens. Nothing is charged until you choose to buy.",
  },
  picked: { founding: "You picked: Founding member, $49 once.", monthly: "You picked: Monthly, $9 a month." },
} as const;

export const FOOTER = "© Repwise. Built solo, in the open.";

export const CHECKOUT = {
  redirecting: "Redirecting to checkout…",
  cancelled: "Checkout cancelled — no charge made.",
  dismiss: "Dismiss",
  alreadyOwned: "You already have this plan.",
  openApp: "Open the app",
  unavailable: "Checkout is temporarily unavailable — join the waitlist.",
  joinWaitlist: "Join the waitlist",
  generic: "Something went wrong starting checkout. Please try again.",
  busy: "Please wait…",
} as const;
