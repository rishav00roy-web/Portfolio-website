import { CASE_PAGES, categorizedProjects, commissionFacts, projects } from "./projectsData";

const pageFor = (title: string) =>
  CASE_PAGES[{ "Tea Country Holidays": "tea-country-holidays", "IQ Iron Fitness": "iq-iron-fitness", "Clash Bazar": "clash-bazar" }[title] ?? ""];

/** The commercial builds with case studies, in display order. */
export const commissions = projects
  .filter((p) => p.id in commissionFacts)
  .map((p) => ({ title: p.title, description: p.description, page: pageFor(p.title), live: p.link || undefined, ...commissionFacts[p.id] }));

/** Everything else: tools, showcases and client sites. */
export const otherWork = categorizedProjects.flatMap((cat) =>
  cat.items
    .filter((item) => !item.caseStudySlug || item.id === "personal-portfolio-v2")
    .map((item) => ({ id: item.id, title: item.title, description: item.description, href: item.liveUrl ?? item.githubUrl ?? "/work/index.html" })),
);
