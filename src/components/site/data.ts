import type { Billing, ModalKind } from "./store";

export const navLinks = [
  { href: "#product", label: "Product" },
  { href: "#pricing", label: "Pricing" },
  { href: "#docs", label: "Docs" },
  { href: "#changelog", label: "Changelog" },
  { href: "#ask", label: "Ask" },
] as const;

export const trustNames = ["galger66", "galgerone", "Mytest"] as const;

export type Pane = {
  id: string;
  label: string;
  bar: string;
  stats: { value: string; label: string }[];
  rows: { title: string; meta: string; detail: string }[];
};

export const panes: Pane[] = [
  {
    id: "updates",
    label: "Updates",
    bar: "bar-a",
    stats: [
      { value: "2", label: "Public repositories" },
      { value: "0", label: "GitHub releases" },
      { value: "0", label: "Open issues" },
    ],
    rows: [
      {
        title: "galgerone",
        meta: "Public · Pushed Mar 13, 2019",
        detail:
          "README, SUPERDUPER, and mytest.txt. No releases and no open issues. https://github.com/galger66/galgerone",
      },
      {
        title: "Mytest",
        meta: "Public · Empty since Mar 13, 2019",
        detail:
          "The repository exists, but GitHub has no commits on it yet. https://github.com/galger66/Mytest",
      },
    ],
  },
  {
    id: "docs",
    label: "Docs",
    bar: "bar-b",
    stats: [
      { value: "3", label: "Files in galgerone" },
      { value: "1", label: "README" },
      { value: "0", label: "Linked to a release" },
    ],
    rows: [
      {
        title: "README.md",
        meta: "galgerone · 22 bytes",
        detail: "The file is two lines: a heading “galgerone” and the same word again.",
      },
      {
        title: "SUPERDUPER",
        meta: "galgerone · blank",
        detail: "A file at the repo root. Its only content is a blank line.",
      },
      {
        title: "mytest.txt",
        meta: "galgerone · blank",
        detail: "A text file at the repo root. Its only content is a blank line.",
      },
    ],
  },
  {
    id: "answers",
    label: "Answers",
    bar: "bar-c",
    stats: [
      { value: "0", label: "Open issues" },
      { value: "0", label: "Open pull requests" },
      { value: "0", label: "Releases to quote" },
    ],
    rows: [
      {
        title: "No issues on galgerone",
        meta: "Issues · 0",
        detail: "Nothing is open or closed. There is no support thread to quote yet.",
      },
      {
        title: "No issues on Mytest",
        meta: "Issues · 0",
        detail: "The empty repository has no issues, and no commits to discuss.",
      },
      {
        title: "No pull requests",
        meta: "galger66 · both repos",
        detail: "Open-issue counts are zero, which on GitHub includes pull requests.",
      },
    ],
  },
  {
    id: "audience",
    label: "Audience",
    bar: "bar-d",
    stats: [
      { value: "2", label: "Public repos" },
      { value: "0", label: "Followers" },
      { value: "2019", label: "Account opened" },
    ],
    rows: [
      {
        title: "Anyone on the internet",
        meta: "Visibility · public",
        detail: "galgerone and Mytest are both public. Nothing on this account is private.",
      },
      {
        title: "galger66",
        meta: "Owner · 0 followers, 0 following",
        detail: "The account was created March 13, 2019. https://github.com/galger66",
      },
      {
        title: "No org audiences",
        meta: "Personal account",
        detail: "Both repositories sit on the user, not an organization.",
      },
    ],
  },
];

export const features = [
  {
    title: "One source",
    body: "Changelog, docs, and support answers start from the same draft. Nothing ships from a side document.",
    icon: "layers" as const,
  },
  {
    title: "Workflows 2.0",
    body: "Move an update from draft to customers in minutes. Reviewers sign off in the thread, not in a week of pings.",
    icon: "workflow" as const,
  },
  {
    title: "Docs that follow",
    body: "When the note publishes, the linked article updates with it. The doc is never a version behind.",
    icon: "book" as const,
  },
  {
    title: "Answers from the source",
    body: "Support replies quote the current page. Stale macros don't get the last word.",
    icon: "messages" as const,
  },
  {
    title: "Audience rules",
    body: "Ship a note to one plan, one region, or everyone. The same draft, different doors.",
    icon: "users" as const,
  },
  {
    title: "A record you can trust",
    body: "Every release keeps its author, status, and exactly what customers were shown.",
    icon: "shield" as const,
  },
];

export type Plan = {
  id: string;
  blurb: string;
  monthly: number | null;
  annual: number | null;
  cta: string;
  modal: Exclude<ModalKind, null>;
  featured?: boolean;
  features: string[];
};

export const plans: Plan[] = [
  {
    id: "Starter",
    blurb: "For a single product finding its voice.",
    monthly: 0,
    annual: 0,
    cta: "Start free",
    modal: "signup",
    features: ["1 workspace", "Changelog and docs", "2 seats", "7-day publish history"],
  },
  {
    id: "Team",
    blurb: "For teams that ship customer updates every week.",
    monthly: 30,
    annual: 24,
    cta: "Start free trial",
    modal: "signup",
    featured: true,
    features: [
      "Unlimited published updates",
      "Workflows 2.0 approvals",
      "Docs that follow the changelog",
      "Answers quoted from the source",
      "10 seats",
    ],
  },
  {
    id: "Enterprise",
    blurb: "For review, SSO, and more than one region.",
    monthly: null,
    annual: null,
    cta: "Book a demo",
    modal: "demo",
    features: ["SSO and audit log", "Audience rules by plan and region", "Dedicated partner", "Custom retention"],
  },
];

export function planPrice(plan: Plan, billing: Billing): string {
  const amount = billing === "annual" ? plan.annual : plan.monthly;
  if (amount === null) return "Custom";
  if (amount === 0) return "$0";
  return `$${amount}`;
}

export const quotes = [
  {
    quote: "Two public repositories. galgerone has three files. Mytest has no commits.",
    name: "galger66",
    role: "GitHub",
    company: "since Mar 13, 2019",
  },
  {
    quote: "The README is the whole product note: a heading that says galgerone, then the same word again.",
    name: "README.md",
    role: "galgerone",
    company: "22 bytes",
  },
  {
    quote: "GitHub lists zero releases, zero issues, and zero pull requests across both repositories.",
    name: "Releases",
    role: "Changelog",
    company: "empty",
  },
];

export const articles = [
  {
    id: "readme",
    title: "README.md",
    category: "galgerone",
    href: "https://github.com/galger66/galgerone/blob/master/README.md",
    body: "The only written doc on the account. It reads: “# galgerone” and then “galgerone”. Last push on the repository was March 13, 2019.",
  },
  {
    id: "superduper",
    title: "SUPERDUPER",
    category: "galgerone",
    href: "https://github.com/galger66/galgerone/blob/master/SUPERDUPER",
    body: "A file at the root of galgerone. It has no words — GitHub stores a single blank line.",
  },
  {
    id: "mytest",
    title: "mytest.txt",
    category: "galgerone",
    href: "https://github.com/galger66/galgerone/blob/master/mytest.txt",
    body: "A text file next to the README. Same as SUPERDUPER: one blank line, nothing else.",
  },
  {
    id: "empty-repo",
    title: "Mytest is empty",
    category: "Mytest",
    href: "https://github.com/galger66/Mytest",
    body: "Created March 13, 2019. GitHub returns no default branch because the repository has never had a commit.",
  },
];

export const releases = [
  {
    id: "galgerone",
    version: "galgerone",
    tag: "No release",
    date: "Mar 13, 2019",
    href: "https://github.com/galger66/galgerone",
    body: "Repository created and pushed the same day. The public files are README.md, SUPERDUPER, and mytest.txt. GitHub has no release and no tags to publish.",
  },
  {
    id: "mytest",
    version: "Mytest",
    tag: "Empty",
    date: "Mar 13, 2019",
    href: "https://github.com/galger66/Mytest",
    body: "Repository created the same afternoon. It is still empty: no branch, no files, no release.",
  },
];
