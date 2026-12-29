import { PROFILE, education, languages, skills } from "./profile";

export const SITE_URL = "https://byrishav.online";

const PERSON_ID = `${SITE_URL}/#person`;
const WEBSITE_ID = `${SITE_URL}/#website`;

export function personSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    "@id": PERSON_ID,
    name: PROFILE.name,
    givenName: "Rishav",
    familyName: "Roy",
    jobTitle: PROFILE.role,
    description: PROFILE.summary,
    url: SITE_URL,
    image: `${SITE_URL}/og.jpg?v=2`,
    email: `mailto:${PROFILE.email}`,
    telephone: "+91-60019-14771",
    address: {
      "@type": "PostalAddress",
      addressLocality: "Jorhat",
      addressRegion: "Assam",
      addressCountry: "IN",
    },
    homeLocation: { "@type": "Place", name: PROFILE.hometown },
    alumniOf: education.map((e) => ({ "@type": "EducationalOrganization", name: e.school })),
    hasOccupation: {
      "@type": "Occupation",
      name: PROFILE.role,
      description:
        "Building commercial-grade local-first CRMs, enterprise FOIA workflows, and full-stack web applications.",
      occupationLocation: { "@type": "City", name: "Jorhat" },
    },
    worksFor: { "@type": "Organization", name: "LIOS Lab", url: "https://lioslab.org" },
    knowsLanguage: languages.map((l) => (l.name === "Bangla" ? "Bengali" : l.name)),
    knowsAbout: [...new Set(skills.flatMap((g) => g.items))],
    sameAs: PROFILE.socials.map((s) => s.url),
  };
}

export function websiteSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": WEBSITE_ID,
    name: `${PROFILE.name} Portfolio`,
    url: SITE_URL,
    inLanguage: "en-IN",
    publisher: { "@id": PERSON_ID },
  };
}

/**
 * Atelier Systems, the studio, as a ProfessionalService founded by the one
 * Person entity. Services come from the studio page; no prices.
 */
export function studioSchema(services: { name: string; detail: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    "@id": `${SITE_URL}/atelier#studio`,
    name: "Atelier Systems",
    url: `${SITE_URL}/atelier`,
    logo: `${SITE_URL}/brand/atelier-logo.webp`,
    image: `${SITE_URL}/og-atelier.jpg`,
    description:
      "A small studio that designs and builds websites, automations and AI tools for growing businesses.",
    founder: { "@id": PERSON_ID },
    email: `mailto:${PROFILE.email}`,
    telephone: "+91-60019-14771",
    address: { "@type": "PostalAddress", addressLocality: "Jorhat", addressRegion: "Assam", addressCountry: "IN" },
    // Local first (for "developer near me" searches in Jorhat and Assam), then everywhere else.
    // Add Chennai here when Rishav moves.
    areaServed: [
      { "@type": "City", name: "Jorhat" },
      { "@type": "State", name: "Assam" },
      { "@type": "Country", name: "India" },
      "Worldwide",
    ],
    knowsAbout: ["Website development", "Web app development", "Next.js", "SEO", "AI agents", "Business automation"],
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Services",
      itemListElement: services.map((s) => ({
        "@type": "Offer",
        itemOffered: { "@type": "Service", name: s.name, description: s.detail },
      })),
    },
  };
}

/** FAQPage for the questions shown on /atelier (same data, so they always match). */
export function faqSchema(faq: { q: string; a: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "@id": `${SITE_URL}/atelier#faq`,
    mainEntity: faq.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };
}

/**
 * ProfilePage is a claim about *this page*, not about the site, so it belongs
 * on the homepage alone — a case-study index that also calls itself a profile
 * page is telling search engines two different things about one URL.
 */
export function profilePageSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    "@id": `${SITE_URL}/#profile`,
    url: SITE_URL,
    dateCreated: "2026-08-01T00:00:00+00:00",
    isPartOf: { "@id": WEBSITE_ID },
    mainEntity: { "@id": PERSON_ID },
  };
}
