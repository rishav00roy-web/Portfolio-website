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
      "A gym's whole member register in one HTML file. It runs offline on the owner's old laptop: members, plans, dues, birthdays and ready-written WhatsApp reminders, with no server and no monthly fee.",
    tags: ["HTML", "CSS", "JavaScript", "Works offline"],
    link: "",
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
      "Work in progress: a gaming store for the V7 CLASH channel, where a buyer's money will wait until the order has been checked. The pages are up; it does not take payments yet.",
    tags: ["Next.js", "React", "Tailwind CSS", "Work in progress"],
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

/** Who each commission was for and when, for the AI's answers. */
export const commissionFacts: Record<number, { client: string; period: string }> = {
  1: { client: "A travel agency owner", period: "Jun to Aug 2026" },
  2: { client: "IQ Iron Fitness, a gym", period: "Jun 2026" },
  3: { client: "V7 CLASH, a Clash of Clans YouTube channel", period: "In progress" },
};

/** Where each project's case study lives. The keys were public addresses once and still redirect. */
export const CASE_PAGES: Record<string, string> = {
  "tea-country-holidays": "/case-tea.html",
  "iq-iron-fitness": "/case-iq.html",
  "clash-bazar": "/work/clash-bazar.html",
  "personal-portfolio-v2": "/work/byrishav.html",
};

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
        githubRepoName: "gym-crm",
        category: "Client Websites",
        description: "A gym's whole member register in one HTML file. It runs offline on the owner's old laptop: members, plans, dues, birthdays and ready-written WhatsApp reminders, with no server and no monthly fee.",
        tags: ["HTML", "CSS", "JavaScript", "Works offline"],
        caseStudySlug: "iq-iron-fitness",
        githubUrl: "https://github.com/rishav00roy-web/gym-crm",
        badge: "Works offline",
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
        description: "Work in progress: a gaming store for the V7 CLASH channel, where a buyer's money will wait until the order has been checked. The pages are up; it does not take payments yet.",
        tags: ["Next.js", "React", "Work in progress"],
        caseStudySlug: "clash-bazar",
        liveUrl: "https://clash-bazar.vercel.app",
        badge: "Work in progress",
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
