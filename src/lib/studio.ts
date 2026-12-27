/*
 * Atelier Systems: what the studio offers and how a project runs. Taken from
 * the studio's own quotation; prices and client contacts stay off the site
 * (the quote is confidential).
 */

export const SERVICES = [
  { name: "Websites and migrations", detail: "New sites, or an old HTML site rebuilt in Next.js and React." },
  { name: "Built to be found", detail: "Clean titles, descriptions and city pages, so local customers can find you." },
  { name: "An admin you run", detail: "Change prices, packages and content yourself, without calling a developer." },
  { name: "Integrations", detail: "Maps, payments, bookings and the tools you already use." },
  { name: "AI agents and automation", detail: "Agents and automations that take repetitive work off your team." },
  { name: "Monthly care", detail: "Updates, fixes and uptime checks after launch, billed month to month." },
];

/**
 * Questions people ask, answered first-sentence-first so search and AI
 * answer engines can quote them. Every answer restates what the page already
 * says: no prices, no promises the studio has not made.
 */
export const FAQ = [
  {
    q: "What does Atelier Systems build?",
    a: "Websites, automations and AI tools for small and growing businesses. That covers new sites and rebuilds of old ones, admin panels you run yourself, integrations such as maps, payments and bookings, and AI agents that take repetitive work off your team.",
  },
  {
    q: "How is a project priced?",
    a: "Every project starts with a written, fixed-scope quote that lists exactly what you'll get. Half is paid to begin and the rest on delivery.",
  },
  {
    q: "Can I update the website myself?",
    a: "Yes. Each site comes with an admin where you change prices, packages and content yourself, without calling a developer.",
  },
  {
    q: "Who owns the website when it's finished?",
    a: "You do. Once the final payment is in, the code and every login are yours.",
  },
  {
    q: "What happens after launch?",
    a: "Monthly care is available: updates, fixes and uptime checks, billed month to month.",
  },
  {
    q: "Where is the studio based?",
    a: "Jorhat, Assam, in India. Rishav Roy runs the studio and works with clients across India and abroad, remotely.",
  },
];

export const PROCESS = [
  { name: "A fixed scope", detail: "A written quote that lists exactly what you'll get." },
  { name: "Half to start", detail: "50% to begin, the rest on delivery." },
  { name: "Two rounds of revisions", detail: "Send each round as one list of changes." },
  { name: "Handover", detail: "Once the final payment is in, the code and every login are yours." },
];

/**
 * Client sites that live outside the project data, in the order Rishav set
 * (22 Dec 2026): Abondhu first and featured, then the Lios lab portfolio and
 * the sites it lists, then Arcaven, then the builds on vercel.app addresses.
 * No status wording: a card is the site, what it is, and a link.
 */
export type StudioSite = {
  key: string;
  title: string;
  kind: string;
  description: string;
  href: string;
  /** Has a phone screen grab in shots/mobile. */
  phone?: boolean;
  /** Desktop grab file name in shots/desktop, when it is not `key`. */
  shot?: string;
};

export const FEATURED_SITE: StudioSite = {
  key: "abondhu",
  title: "Abondhu",
  kind: "Scrap pickup platform",
  description:
    "Doorstep scrap pickup, starting in Jorhat. A verified dealer comes to your door, weighs your scrap and pays on the spot. It is live and has customers. We built the site, the dealer sign-up in English and Assamese, the admin dashboard and the Android app, and did its SEO.",
  href: "https://abondhu.com",
  phone: true,
};

/** Lios lab and every site its work list shows, in its order. */
export const LIOS_SITES: StudioSite[] = [
  {
    key: "lioslab",
    shot: "lioslab-live",
    title: "Lios lab",
    kind: "Studio portfolio",
    description: "The portfolio of Lios lab, a design and engineering studio: its work with a short film for each project, its services, and a four-step way of working.",
    href: "https://lioslab.org",
  },
  {
    key: "iskul-india",
    shot: "iskul-india-live",
    title: "Iskul India",
    kind: "Education showcase",
    description: "A showcase for schools, skills labs and smart farming, with sign-up for students and institutions.",
    href: "https://iskulindia.org",
  },
  {
    key: "sj24",
    shot: "sj24-live",
    title: "Satyamev Jayate 24",
    kind: "News portal and newsroom",
    description: "SJ24, a news site in English and Assamese, with a signed-in newsroom where reporters file stories and editors publish them.",
    href: "https://sj24.in",
  },
  {
    key: "spects",
    shot: "spects-live",
    title: "SPECTS",
    kind: "Events and talent platform",
    description: "Sardar Patel Events cum Talent Search in Patna: a Hindi and English site with registrations, payments and live scores.",
    href: "https://spects.in",
  },
  {
    key: "ggf-studios",
    title: "GGF Studios",
    kind: "Rural cinema network",
    description: "Bringing cinema to every village in Assam: pages for partners, producers and screenings, told through scroll-driven drawings.",
    href: "https://ggfsite.vercel.app",
    phone: true,
  },
  {
    key: "rkpm",
    shot: "rkpm-live",
    title: "Shri Shri Radha Krishna",
    kind: "Temple project site",
    description: "The site for the proposed Prem Mandir near Jorhat, in English, Assamese and Hindi.",
    href: "https://rkpm.org",
  },
  {
    key: "vamshaa",
    title: "Vamshaa",
    kind: "Agrotech foundation",
    description: "A ten-page site for the Vamshaa Agrotech Foundation and its bamboo and waste work that gives villages a living.",
    href: "https://vamshaa.org",
    phone: true,
  },
  {
    key: "gramya-sarvodaya",
    shot: "gramya-sarvodaya-live",
    title: "Gramya Sarvodaya",
    kind: "Rural development foundation",
    description: "Strong villages, a prosperous nation: the foundation's programmes, its approach and the ways to get involved.",
    href: "https://gramyasarvodaya.org",
  },
];

export const ARCAVEN_SITE: StudioSite = {
  key: "arcaven",
  title: "Arcaven Solutions",
  kind: "Customer support company",
  description:
    "A site for an outsourced customer support company. A live demo answers the same message as people, AI or both, a slider shows the monthly price, and a short set of questions takes the enquiry.",
  href: "https://arcaven.solutions",
  phone: true,
};

/** Other client sites on their own domain, after Arcaven. */
export const OWN_DOMAIN_SITES: StudioSite[] = [
  {
    key: "jdu-assam",
    title: "JD(U) Assam",
    kind: "Political party site",
    description: "The site for the Assam unit of Janata Dal (United): its history, sourced figures, all 85 Bihar MLAs to search, a district map of Assam and a membership form.",
    href: "https://jduassam.org",
    phone: true,
  },
];
