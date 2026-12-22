export const projects = [
  {
    id: 1,
    title: "Tea Country Holidays",
    description:
      "A travel site with its own admin, built for an agency owner who isn't technical. She manages 34 packages across 24 destinations, changes prices and posts new offers herself, without touching code or calling a developer.",
    tags: ["Next.js", "Supabase", "PostgreSQL", "Tailwind CSS", "Custom CMS", "PKCE OAuth"],
    link: "https://tea-country-holidays.vercel.app",
    images: [
      "/assets/projects/tea-1.webp",
      "/assets/projects/tea-2.webp",
      "/assets/projects/tea-3.jpg",
    ],
  },
  {
    id: 2,
    title: "IQ Iron Fitness",
    description:
      "A cloud membership system for a gym, with billing, trainer salary slips and a daily dashboard, built to run well on the owner\u2019s older laptop and his iPhone 15 Pro Max.",
    tags: ["Next.js", "Supabase", "PostgreSQL", "Tailwind CSS", "TypeScript", "Billing Engine"],
    link: "https://iq-iron-fitness-online-crm.vercel.app",
    images: [
      "/assets/projects/gym-online-1.webp",
      "/assets/projects/gym-online-2.webp",
      "/assets/projects/gym-online-3.webp",
    ],
  },
  {
    id: 3,
    title: "Clash Bazar",
    description:
      "A store for the V7 CLASH gaming channel. Stripe and PayPal payments are held until the order is checked and a 7-day safety window has passed.",
    tags: ["Next.js", "Supabase", "Stripe", "PayPal", "Transaction Security", "Discord API"],
    link: "https://clash-bazar.vercel.app",
    images: [
      "/assets/projects/clash-1.webp",
      "/assets/projects/clash-2.webp",
      "/assets/projects/clash-3.webp",
    ],
  },
  {
    id: 4,
    title: "byrishav.online",
    description:
      "This site: Rishav Roy's portfolio and the Atelier Systems studio page in one Next.js app, with an AI assistant that knows both and local SEO.",
    tags: ["Next.js 16", "GSAP", "Tailwind CSS v4", "TypeScript", "Groq AI"],
    link: "https://byrishav.online",
    images: [
      "/assets/projects/shots/desktop/personal-portfolio-v2.webp",
      "/assets/projects/shots/mobile/personal-portfolio-v2.webp",
    ],
  },
];

export interface CaseStudy {
  title: string;
  tagline: string;
  /** One complete sentence for search results, under 155 characters. */
  summary: string;
  client: string;
  period: string;
  color: string;
  tags: string[];
  links: { label: string; url: string; icon?: string }[];
  problem: string;
  solution: string;
  architecture: {
    description: string;
    steps: { title: string; desc: string }[];
  };
  challenges: { title: string; description: string; fix: string }[];
  metrics: { value: string; label: string }[];
  businessValue: string;
  lessons?: string;
  futureImprovements?: string;
}

/*
 * Case study copy. Plain words, sentence case, the studio speaks as "we".
 * Every number and claim here was already on the site: add nothing new
 * without Rishav confirming it. No status wording for client work.
 */
export const caseStudiesData: Record<number, CaseStudy> = {
  1: {
    title: "Tea Country Holidays",
    tagline: "A travel site with an admin the owner runs herself",
    summary: "How we built Tea Country Holidays, a travel site with its own admin, so the owner updates 34 packages and her prices without a developer.",
    client: "Tea Country Holidays, a travel agency",
    period: "Jan 2026 \u2013 Apr 2026",
    metrics: [
      { label: "Packages", value: "34" },
      { label: "Destinations", value: "24" },
      { label: "Run by", value: "The owner" },
      { label: "Admin sign-in", value: "PKCE OAuth" }
    ],
    tags: ["Next.js", "Supabase", "PostgreSQL", "Tailwind CSS", "Custom CMS", "PKCE OAuth"],
    links: [
      { label: "Visit site", url: "https://tea-country-holidays.vercel.app", icon: "live" }
    ],
    problem: "The owner ran her travel business from Excel sheets and Word files. An earlier website had cost her a lot and did little. She could not change a price or add an offer without paying a developer.",
    solution: "We built her a new travel site with its own admin. She adds packages, changes prices, edits destinations and posts offers herself, with no code.",
    architecture: {
      description: "A database behind the site, and an admin designed around one owner who isn't technical.",
      steps: [
        { title: "The owner's admin", desc: "She adds, edits and removes packages, destinations, prices and page content." },
        { title: "Offers", desc: "A banner system for posting deals and taking them down again." },
        { title: "Sign-in", desc: "Admin access is protected by a PKCE OAuth sign-in." },
        { title: "Fast pages", desc: "Public pages are served from Vercel's CDN, so they load quickly." }
      ]
    },
    challenges: [
      {
        title: "An admin for someone who isn't technical",
        description: "Ready-made CMS platforms were too complicated for what she needed, and a plain static site would have meant calling a developer for every price change.",
        fix: "We built our own admin on Supabase, laid out the way she already works: packages, destinations, prices and offers."
      },
      {
        title: "34 packages across 24 destinations",
        description: "The data had to be well structured, but still simple enough for one person to manage without getting lost.",
        fix: "We shaped the database around how she thinks about her business, not around textbook rules, so the admin stays easy to follow."
      }
    ],
    businessValue: "Her business now runs from one site she controls. Price changes, new packages and offers no longer need a developer.",
    lessons: "For an owner who isn't technical, the admin matters as much as the public site. It has to match how she thinks about her business.",
    futureImprovements: "Flight search through airline APIs, and online payments linked to her customer records.",
    color: "#F5B301"
  },
  2: {
    title: "IQ Iron Fitness",
    tagline: "A cloud gym system with billing and trainer pay built in",
    summary: "How we built IQ Iron Fitness, a cloud gym system: 110+ members, automatic invoices and trainer pay, fast on an old laptop and a phone.",
    client: "IQ Iron Fitness, a gym",
    period: "Oct 2025 \u2013 Jan 2026",
    metrics: [
      { label: "Members", value: "110+" },
      { label: "Room for", value: "500+" },
      { label: "Devices", value: "In sync" },
      { label: "Billing", value: "Automatic" }
    ],
    tags: ["Next.js", "Supabase", "PostgreSQL", "Tailwind CSS", "TypeScript", "Billing Engine"],
    links: [
      { label: "Visit site", url: "https://iq-iron-fitness-online-crm.vercel.app", icon: "live" },
      { label: "Read the code", url: "https://github.com/rishav00roy-web/IQ-iron-fitness-online-crm", icon: "github" }
    ],
    problem: "The gym owner had 110+ members to track, bills to send and trainer pay to work out. It all had to run well on an old laptop and on his phone.",
    solution: "We moved the gym's system online, so every device stays in sync. It writes membership invoices, works out trainer salary slips, and shows the day at a glance: pending, expiring and expired memberships, birthdays, money owed and the month's takings.",
    architecture: {
      description: "Hosted in the cloud, with live sync, automatic billing and screens built for older hardware.",
      steps: [
        { title: "Live sync", desc: "A change made on one device shows up on every other device straight away, through Supabase." },
        { title: "Billing", desc: "Works out what each member owes, tracks payments and makes invoices to download." },
        { title: "Salary slips", desc: "Adds up each trainer's base pay and personal training commission, and makes the slip." },
        { title: "Built for older devices", desc: "Tested and tuned on the owner's older laptop and on Safari on his iPhone." }
      ]
    },
    challenges: [
      {
        title: "Printing invoices from a phone",
        description: "Invoice layouts broke on mobile browsers, with content spilling off the page.",
        fix: "We rebuilt the print layout on a simple grid with standard print styles, so invoices come out sharp without a heavy PDF library."
      },
      {
        title: "Two people editing at once",
        description: "When more than one receptionist updated records at the same time, screens showed out-of-date data.",
        fix: "The screen changes as soon as someone saves, and Supabase's live updates keep every device in step, so the records stay correct."
      }
    ],
    businessValue: "Paper records are gone. The owner sees the whole gym at a glance, billing and pay are automatic, and the system can grow with the gym.",
    lessons: "Building for the owner's real laptop shaped the design more than any benchmark would have.",
    futureImprovements: "Text messages to members through an SMS service, and sync with a fingerprint scanner.",
    color: "#10B981"
  },
  3: {
    title: "Clash Bazar",
    tagline: "A gaming store that holds each payment until the order is checked",
    summary: "How we built Clash Bazar for V7 CLASH: a gaming store that holds payments until each order is checked, so buyers and sellers are safe.",
    client: "V7 CLASH, a Clash of Clans YouTube channel",
    period: "May 2026",
    metrics: [
      { label: "Payment hold", value: "7 days" },
      { label: "Payments", value: "Stripe and PayPal" },
      { label: "Payment check", value: "Every 5 min" }
    ],
    tags: ["Next.js", "Supabase", "Stripe", "PayPal", "Transaction Security", "Discord API"],
    links: [
      { label: "Visit site", url: "https://clash-bazar.vercel.app", icon: "live" }
    ],
    problem: "Trading game accounts is full of scams. Buyers reverse payments, and sellers take accounts back after being paid. The V7 CLASH channel needed a safe way to trade for its community.",
    solution: "We built a store that holds each payment until the order is checked and a 7-day safety window passes. Payments go through Stripe and PayPal. The owner runs orders, checks activity and keeps the books from his own admin, with no code.",
    architecture: {
      description: "Every payment moves through set steps, with automatic checks along the way.",
      steps: [
        { title: "Payment held", desc: "The buyer pays through Stripe or PayPal, and the money is held while the order goes through." },
        { title: "Order checked", desc: "The account details or the service are checked before anything is paid out." },
        { title: "Safety window", desc: "Seven days must pass before the seller is paid." },
        { title: "The owner's admin", desc: "One place to run orders, watch activity and keep the books." }
      ]
    },
    challenges: [
      {
        title: "Missed payment notifications",
        description: "Stripe and PayPal sometimes fail to send their payment notifications. That can leave an order stuck: the buyer has paid, but the store doesn\u2019t know.",
        fix: "Every 5 minutes the store asks the payment providers directly, so its records stay right even when a notification goes missing."
      },
      {
        title: "Sellers taking accounts back",
        description: "After being paid, a seller can try to get the game account back through Supercell\u2019s account recovery.",
        fix: "The 7-day safety window: the account must be fully handed over and locked before the money is released."
      }
    ],
    businessValue: "The channel now has a safe middleman for its community, with the admin tools to run it alone.",
    lessons: "Money needs careful handling. Every payment step needs a backup check, because payment notifications can go missing.",
    futureImprovements: "Automatic checks on game accounts through Supercell's API.",
    color: "#8B5CF6"
  },
  4: {
    title: "byrishav.online",
    tagline: "Rishav Roy's portfolio and the Atelier Systems studio page: two sites, one codebase",
    summary: "How Rishav Roy rebuilt byrishav.online: a portfolio for recruiters and a studio page for clients, with an AI assistant, fast pages and local SEO.",
    client: "Personal project",
    period: "Nov 2026",
    metrics: [
      { label: "Sites", value: "2" },
      { label: "Layout shift", value: "0.01" },
      { label: "AI assistant", value: "Psunk" },
      { label: "Tests", value: "15 passing" }
    ],
    tags: ["Next.js 16", "React 19", "Tailwind CSS v4", "GSAP", "Lenis", "Groq AI", "Schema.org"],
    links: [
      { label: "Visit site", url: "https://byrishav.online", icon: "live" },
      { label: "Atelier Systems", url: "https://byrishav.online/atelier", icon: "live" },
      { label: "Read the code", url: "https://github.com/rishav00roy-web/Portfolio-website", icon: "github" }
    ],
    problem: "One site had to do two jobs. Recruiters want to read about Rishav quickly. Clients want to see work and start a project. Mixing both on one page served neither.",
    solution: "We split it into two sites that share one codebase. The portfolio has a sunset hero, the story of his path and his experience. Atelier Systems, the studio page, has its own ivory and teal look, the client work, a clients section and a contact form. Psunk, an AI assistant, answers questions on both, using each site's own content.",
    architecture: {
      description: "One Next.js app with two identities. Both read the same data, so the pages, the assistant and the search data never disagree.",
      steps: [
        { title: "Two identities", desc: "Each site has its own colours and fonts, scoped in CSS, and an animated logo trace carries you from one to the other." },
        { title: "One source of facts", desc: "Profile, services, work and FAQ live in shared data files that feed the pages, the AI assistant, llms.txt and the search schema." },
        { title: "AI assistant", desc: "Psunk runs on Groq and answers from each site's facts only, with no prices or private client details." },
        { title: "Found by people and AI", desc: "Structured data, an FAQ that answers first, llms.txt and a robots.txt that welcomes AI search and answer engines." }
      ]
    },
    challenges: [
      {
        title: "Smooth on slow phones",
        description: "A moving background grid, screenshots and animations made the page stutter on slower phones.",
        fix: "The grid sleeps when nothing moves, screenshots are plain images, and text effects that cost a repaint were removed. Dropped frames fell from 78% to 6% in a slowed-down test."
      },
      {
        title: "Two looks without two codebases",
        description: "The studio needed a light ivory look while the portfolio stays dark, on the same components.",
        fix: "Each site sets its own colour and font variables in one scope, so shared parts like the contact form and chat dress themselves for the site they're on."
      }
    ],
    businessValue: "Recruiters get a clear story and a CV in a few seconds. Clients get the studio, its work and a quote request, and the studio can be found when someone asks a search engine or an AI assistant for a developer in Jorhat.",
    lessons: "Plain words and fast pages beat effects. Every animation has to earn its place, and every claim on the page has to be true.",
    futureImprovements: "Add Chennai to the studio's local pages after the move, and a short video demo of the invoice reader.",
    color: "#CDF22B"
  }
};

/** URL slug for each case study. Keep these stable, they are public URLs. */
export const caseStudySlugs: Record<number, string> = {
  1: "tea-country-holidays",
  2: "iq-iron-fitness",
  3: "clash-bazar",
  4: "personal-portfolio-v2",
};

export type CaseStudyWithSlug = CaseStudy & { id: number; slug: string };

export const allCaseStudies: CaseStudyWithSlug[] = Object.keys(caseStudiesData).map((key) => {
  const id = Number(key);
  return { id, slug: caseStudySlugs[id], ...caseStudiesData[id] };
});

export function getCaseStudyBySlug(slug: string): CaseStudyWithSlug | null {
  return allCaseStudies.find((c) => c.slug === slug) ?? null;
}

export function getSlugById(id: number): string | undefined {
  return caseStudySlugs[id];
}

export interface ProjectListing {
  id: string;
  title: string;
  githubRepoName: string;
  category: "Client Websites" | "Design-Heavy / Showcase Builds" | "Web Apps / Tools";
  description: string;
  tags: string[];
  caseStudySlug?: string;
  liveUrl?: string;
  githubUrl?: string;
  badge?: string;
}

/** What each category is called on the page. */
export const categoryLabels: Record<ProjectListing["category"], string> = {
  "Client Websites": "Client work",
  "Design-Heavy / Showcase Builds": "Design showcases",
  "Web Apps / Tools": "Apps and tools",
};

export const categorizedProjects: {
  category: "Client Websites" | "Design-Heavy / Showcase Builds" | "Web Apps / Tools";
  summary: string;
  items: ProjectListing[];
}[] = [
  {
    category: "Client Websites",
    summary: "Sites and systems built for businesses, each one run by its owner.",
    items: [
      {
        id: "tea-country-holidays",
        title: "Tea Country Holidays",
        githubRepoName: "tea-country-holidays",
        category: "Client Websites",
        description: "A travel site for an agency owner who isn't technical. She runs 34 packages across 24 destinations from her own admin, and visitors can ask an AI concierge (Google Gemini) questions and book online.",
        tags: ["Next.js 16", "Supabase", "PKCE OAuth", "Google Gemini"],
        caseStudySlug: "tea-country-holidays",
        liveUrl: "https://tea-country-holidays.vercel.app",
        githubUrl: "https://github.com/rishav00roy-web/tea-country-holidays",
        badge: "Travel site and admin",
      },
      {
        id: "iq-iron-fitness-online-crm",
        title: "IQ Iron Fitness",
        githubRepoName: "IQ-iron-fitness-online-crm",
        category: "Client Websites",
        description: "A cloud membership system for a gym, with billing, trainer salary slips and a daily dashboard. Sold to the gym as a product, and built to run well on the owner's older laptop and his phone.",
        tags: ["Next.js", "Supabase", "PostgreSQL", "TypeScript"],
        caseStudySlug: "iq-iron-fitness",
        liveUrl: "https://iq-iron-fitness-online-crm.vercel.app",
        githubUrl: "https://github.com/rishav00roy-web/IQ-iron-fitness-online-crm",
        badge: "Gym system",
      },
      {
        id: "microgreens-site",
        title: "Infinity Greens",
        githubRepoName: "microgreens-site",
        category: "Client Websites",
        description: "A site for a microgreens farm in Surrey, BC, with its products, recipes and blog, and gentle motion throughout.",
        tags: ["Next.js", "Tailwind v4", "Motion", "Lenis"],
        liveUrl: "https://microgreens-site.vercel.app",
        badge: "Farm storefront",
      },
      {
        id: "truwest-company-page",
        title: "TruWest Mortgage",
        githubRepoName: "Truwest-company-page-",
        category: "Client Websites",
        description: "A lead site for a mortgage broker in BC and Alberta: guides for each kind of borrower, mortgage calculators, 30+ city pages for local search and a step-by-step pre-qualification form.",
        tags: ["Next.js 16", "Turbopack", "Tailwind CSS", "Mortgage calculators"],
        liveUrl: "https://truwest-company-page.vercel.app",
        githubUrl: "https://github.com/rishav00roy-web/Truwest-company-page-",
        badge: "Lead site",
      },
      {
        id: "clashvault",
        title: "Clash Bazar",
        githubRepoName: "ClashVault",
        category: "Client Websites",
        description: "A store for the V7 CLASH gaming channel. Each payment is held until the order is checked and a 7-day safety window has passed. Buyers and sellers each get a dashboard, and the owner settles disputes from his admin.",
        tags: ["Next.js", "Supabase", "Stripe", "PayPal", "Discord API"],
        caseStudySlug: "clash-bazar",
        liveUrl: "https://clash-bazar.vercel.app",
        badge: "Store with payment hold",
      },
    ],
  },
  {
    category: "Design-Heavy / Showcase Builds",
    summary: "Sites kept to show what careful design and smooth motion can do.",
    items: [
      {
        id: "roy-and-co-website",
        title: "Roy Group & Co",
        githubRepoName: "Roy-and-co-website",
        category: "Design-Heavy / Showcase Builds",
        description: "A marketing site for a weddings and events brand, made for desktop first. Smooth scrolling, animations that stay light on the browser, and a header that changes colour as you scroll. Built with Claude Code.",
        tags: ["Next.js", "React 19", "CSS Scroll Timeline", "Editorial Design"],
        liveUrl: "https://roy-and-co-website.vercel.app",
        githubUrl: "https://github.com/rishav00roy-web/Roy-and-co-website",
        badge: "Design showcase",
      },
      {
        id: "chriskennelsite",
        title: "Willchris Kennels",
        githubRepoName: "Chriskennelsite",
        category: "Design-Heavy / Showcase Builds",
        description: "A site for a dog boarding, daycare and grooming business, with its own page for daycare, boarding, grooming and trail walks.",
        tags: ["Next.js", "Supabase", "Tailwind CSS", "PostgreSQL"],
        liveUrl: "https://chriskennel-ruddy.vercel.app",
        githubUrl: "https://github.com/rishav00roy-web/Chriskennelsite",
        badge: "Design showcase",
      },
    ],
  },
  {
    category: "Web Apps / Tools",
    summary: "Apps that take work off people's hands, and the code behind this site.",
    items: [
      {
        id: "gym-crm",
        title: "Gym CRM",
        githubRepoName: "Gym-CRM",
        category: "Web Apps / Tools",
        description: "A member system for gyms in basements with no phone signal. It reads sign-up forms with the camera and keeps everything on the device until the connection comes back.",
        tags: ["Vanilla JS", "IndexedDB", "Tesseract.js OCR", "Service Workers"],
        githubUrl: "https://github.com/rishav00roy-web/Gym-CRM",
        badge: "Works offline",
      },
      {
        id: "job-tracker-and-email-tracker",
        title: "Agentic Job Tracker",
        githubRepoName: "JOB-TRACKER-AND-EMAIL-TRACKER",
        category: "Web Apps / Tools",
        description: "Finds and scores openings from 54 job platforms, moves a card on its board when an interview or rejection email arrives, and tailors a r\u00e9sum\u00e9 while refusing any claim that isn't true.",
        tags: ["Next.js 16", "Turborepo", "Supabase", "IMAP Engine", "Claude AI"],
        liveUrl: "https://job-tracker-and-email-tracker-web-five.vercel.app",
        githubUrl: "https://github.com/rishav00roy-web/JOB-TRACKER-AND-EMAIL-TRACKER",
        badge: "AI agent",
      },
      {
        id: "personal-portfolio-v2",
        title: "byrishav.online",
        githubRepoName: "Portfolio-website",
        category: "Web Apps / Tools",
        description: "This site: Rishav Roy's portfolio and the Atelier Systems studio page in one Next.js app, with an AI assistant that knows both and local SEO.",
        tags: ["Next.js 16", "GSAP", "Tailwind CSS v4", "React 19", "Groq AI"],
        caseStudySlug: "personal-portfolio-v2",
        liveUrl: "https://byrishav.online",
        githubUrl: "https://github.com/rishav00roy-web/Portfolio-website",
        badge: "This site",
      },
    ],
  },
];
