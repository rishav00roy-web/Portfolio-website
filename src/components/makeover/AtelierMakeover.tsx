"use client";

import { useRef } from "react";
import Image from "next/image";
import { ArrowUpRight, Plus } from "lucide-react";
import { ARCAVEN_SITE, FAQ, FEATURED_SITE, LIOS_SITES, OWN_DOMAIN_SITES, PROCESS, SERVICES } from "@/lib/studio";
import { gsap, SplitText, useGSAP } from "@/lib/gsap";
import { MOTION, useEditorialMotion } from "@/lib/motion";

/*
 * Makeover preview of /atelier (look only, nothing here needs to work).
 * A warm paper studio: one statement and the featured build up top, five
 * project covers on soft colour fields, the rest of the work as an archive,
 * services set large, how a project runs, the clients, questions, and a
 * coral contact finale.
 */

const INK = "#161513";
const PAPER = "#f1ece4";
const CORAL = "#ff6845";

const shot = (k: string) => `/assets/projects/shots/desktop/${k}.webp`;
const phone = (k: string) => `/assets/projects/shots/mobile/${k}.webp`;
const host = (href: string) => new URL(href).hostname.replace(/^www\./, "");

const lios = LIOS_SITES[0];
const jdu = OWN_DOMAIN_SITES[0];
const COVERS = [
  { title: FEATURED_SITE.title, kind: FEATURED_SITE.kind, text: FEATURED_SITE.description, href: FEATURED_SITE.href, desk: shot("abondhu"), mobile: phone("abondhu"), field: "#e2d8c3" },
  { title: lios.title, kind: lios.kind, text: lios.description, href: lios.href, desk: shot("lioslab-live"), field: "#d3d8cb" },
  { title: ARCAVEN_SITE.title, kind: ARCAVEN_SITE.kind, text: ARCAVEN_SITE.description, href: ARCAVEN_SITE.href, desk: shot("arcaven"), mobile: phone("arcaven"), field: "#ccd4dc" },
  { title: jdu.title, kind: jdu.kind, text: jdu.description, href: jdu.href, desk: shot("jdu-assam"), mobile: phone("jdu-assam"), field: "#e6d3cb" },
  {
    title: "Pheonix",
    kind: "Streetwear shop",
    text: "A streetwear shop from Jorhat, styled after the rapper AJ Shield. It has 3D models, a cassette player that plays her songs, and orders go straight to WhatsApp.",
    href: "https://pheonix-ashy.vercel.app",
    desk: shot("pheonix"),
    mobile: phone("pheonix"),
    field: "#d9d1c4",
  },
];

const ARCHIVE = [
  ...LIOS_SITES.slice(1).map((s) => ({ title: s.title, kind: s.kind, img: shot(s.shot ?? s.key), where: host(s.href) })),
  { title: "byrishav.online", kind: "Portfolio and studio site", img: shot("personal-portfolio-v2"), where: "byrishav.online" },
  { title: "Tea Country Holidays", kind: "Travel agency", img: shot("tea-country-holidays"), where: "Client build" },
  { title: "IQ Iron Fitness", kind: "Gym membership system", img: "/assets/projects/gym-online-1.webp", where: "Client build" },
  { title: "Clash Bazar", kind: "Creator store", img: shot("clash-bazar"), where: "Client build" },
  { title: "Infinity Greens", kind: "Microgreens farm", img: shot("microgreens-site"), where: "Design and build" },
  { title: "TruWest", kind: "Mortgage broker", img: shot("truwest-company-page"), where: "Design and build" },
  { title: "Roy Group & Co", kind: "Weddings and events", img: shot("roy-and-co-website"), where: "Design and build" },
  { title: "Willchris Kennels", kind: "Dog boarding and grooming", img: shot("chriskennelsite"), where: "Design and build" },
];

const PRODUCTS = [
  { title: "Invoice reader", kind: "AI tool", text: "Reads invoices and receipts and pulls out the vendor, date and amounts." },
  { title: "Support agent", kind: "AI agent", text: "Answers customers from your own information, and hands over to a person when it should." },
  { title: "Job tracker", kind: "AI agent", text: "Scores listings from 54 sites and moves each application when an email arrives." },
  { title: "Gym CRM", kind: "Offline-first tool", text: "Reads sign-up forms with the camera and keeps everything on the device until the signal returns." },
];

const CLIENTS = [
  { name: "AJ Shield", who: "Assamese rapper from Jorhat", photo: "/assets/clients/aj-shield-portrait.webp", built: "Pheonix, her streetwear shop, with a cassette player that plays her songs." },
  { name: "V7 CLASH", who: "Clash of Clans YouTuber", photo: "/assets/clients/v7clash-owner.webp", built: "Clash Bazar, the channel's store, with payments held until each order is done." },
];

const sans = { fontFamily: "'Supreme', sans-serif" } as const;
const serif = { fontFamily: "'Melodrama', Georgia, serif" } as const;

export default function AtelierMakeover() {
  const root = useRef<HTMLDivElement>(null);
  useEditorialMotion(root);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        let split: SplitText | undefined;
        document.fonts.ready.then(() => {
          split = SplitText.create("[data-hero-title]", { type: "words", mask: "words", aria: "auto" });
          gsap
            .timeline({ defaults: { ease: MOTION.ease } })
            .from(split.words, { yPercent: 110, duration: 0.9, stagger: 0.05 })
            .from("[data-hero-image]", { clipPath: "inset(100% 0% 0% 0%)", duration: 1.1, ease: "expo.out" }, 0.3);
        });
        return () => split?.revert();
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <div ref={root} style={{ ...sans, background: PAPER, color: INK }} className="min-h-dvh">
      <header className="flex items-center justify-between px-6 py-5 sm:px-12 xl:px-16">
        <span className="flex items-center gap-3">
          <Image src="/brand/atelier-monogram.webp" alt="" width={357} height={292} className="h-auto w-8 [filter:brightness(0)]" />
          <span className="text-lg font-medium">Atelier Systems</span>
        </span>
        <nav className="flex items-center gap-6 text-base sm:gap-9">
          <span className="hidden sm:inline">Work</span>
          <span className="hidden sm:inline">Services</span>
          <span className="hidden sm:inline">Rishav Roy</span>
          <span className="rounded-full px-5 py-2.5 font-medium text-white" style={{ background: INK }}>Start a project</span>
        </nav>
      </header>

      {/* Statement and the featured build */}
      <section className="px-6 pt-16 sm:px-12 sm:pt-24 xl:px-16">
        <h1 data-hero-title className="max-w-[16ch] text-[12vw] font-medium leading-[0.92] tracking-[-0.045em] sm:text-[7.5vw]">
          Websites, automations and AI tools for growing businesses.
        </h1>
        <div className="mt-10 grid gap-6 sm:grid-cols-12">
          <p className="text-xl leading-relaxed text-black/60 sm:col-span-4">
            A small studio in Jorhat, Assam. Rishav Roy runs it and builds every project himself.
          </p>
        </div>
        <div data-hero-image className="relative mt-12 aspect-[4/3] overflow-hidden rounded-sm sm:aspect-[2/1]">
          <Image src={shot("abondhu")} alt="Abondhu, the home page" fill priority sizes="100vw" className="object-cover object-top" />
        </div>
        <p className="flex justify-between py-4 text-base text-black/55">
          <span>Featured: Abondhu</span>
          <span>abondhu.com</span>
        </p>
      </section>

      {/* Covers */}
      <section aria-labelledby="work" className="pt-24 sm:pt-36">
        <div className="flex items-end justify-between px-6 pb-10 sm:px-12 xl:px-16">
          <h2 id="work" data-reveal style={serif} className="text-6xl leading-[0.9] sm:text-8xl">Work</h2>
          <span className="text-lg text-black/55">{COVERS.length + ARCHIVE.length + PRODUCTS.length} projects</span>
        </div>
        {COVERS.map((c, i) => (
          <article key={c.title} style={{ background: c.field }}>
            <div className={`grid gap-10 px-6 py-16 sm:px-12 sm:py-24 lg:grid-cols-12 lg:items-center xl:px-16`}>
              <div className={`relative lg:col-span-7 ${i % 2 ? "lg:order-2 lg:col-start-6" : ""}`}>
                <div data-panel className="relative aspect-[16/10] overflow-hidden rounded-sm bg-black/5 shadow-[0_30px_60px_-30px_rgba(0,0,0,0.35)]">
                  <Image src={c.desk} alt={`${c.title}, home page`} fill sizes="(max-width: 1023px) 100vw, 55vw" className="object-cover object-top" />
                </div>
                {c.mobile && (
                  <div className={`absolute -bottom-8 w-[22%] overflow-hidden rounded-[1.2rem] border-[3px] border-black/80 shadow-[0_20px_40px_-20px_rgba(0,0,0,0.5)] ${i % 2 ? "-left-2 sm:left-6" : "-right-2 sm:right-6"}`}>
                    <div className="relative aspect-[390/844]">
                      <Image src={c.mobile} alt={`${c.title}, on a phone`} fill sizes="18vw" className="object-cover object-top" />
                    </div>
                  </div>
                )}
              </div>
              <div className={`lg:col-span-4 ${i % 2 ? "lg:order-1 lg:col-start-1" : "lg:col-start-9"}`}>
                <p className="text-base text-black/55">{String(i + 1).padStart(2, "0")} / {c.kind}</p>
                <h3 data-reveal className="mt-4 text-5xl font-medium leading-[0.95] tracking-[-0.035em] sm:text-6xl">{c.title}</h3>
                <p data-rise className="mt-6 text-lg leading-relaxed text-black/70">{c.text}</p>
                <span className="mt-8 inline-flex items-center gap-2 border-b border-black/40 pb-1 text-lg">
                  {host(c.href)} <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </span>
              </div>
            </div>
          </article>
        ))}
      </section>

      {/* Archive */}
      <section aria-labelledby="archive" className="px-6 py-24 sm:px-12 sm:py-32 xl:px-16">
        <h2 id="archive" data-reveal className="text-4xl font-medium tracking-[-0.03em] sm:text-5xl">More websites</h2>
        <ul className="mt-12 grid gap-x-6 gap-y-14 sm:grid-cols-2 xl:grid-cols-3">
          {ARCHIVE.map((a) => (
            <li key={a.title} data-rise>
              <div className="relative aspect-[16/10] overflow-hidden rounded-sm bg-black/5">
                <Image src={a.img} alt={`${a.title}, home page`} fill sizes="(max-width: 639px) 100vw, 33vw" className="object-cover object-top" />
              </div>
              <div className="mt-4 flex items-baseline justify-between gap-4 border-t border-black/15 pt-3">
                <span className="text-xl font-medium">{a.title}</span>
                <span className="truncate text-base text-black/55">{a.kind}</span>
              </div>
            </li>
          ))}
        </ul>

        <h2 data-reveal className="mt-28 text-4xl font-medium tracking-[-0.03em] sm:text-5xl">AI and products</h2>
        <ul className="mt-10 border-t border-black/15">
          {PRODUCTS.map((p) => (
            <li key={p.title} data-rise className="grid gap-2 border-b border-black/15 py-7 sm:grid-cols-12 sm:gap-6">
              <span className="text-3xl font-medium tracking-[-0.02em] sm:col-span-4">{p.title}</span>
              <span className="text-base text-black/55 sm:col-span-2 sm:pt-2">{p.kind}</span>
              <span className="text-lg leading-relaxed text-black/70 sm:col-span-6">{p.text}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* Services, set large */}
      <section aria-labelledby="services" style={{ background: INK, color: PAPER }} className="px-6 py-24 sm:px-12 sm:py-32 xl:px-16">
        <h2 id="services" className="text-lg text-white/55">What we build</h2>
        <ul className="mt-8">
          {SERVICES.map((s) => (
            <li key={s.name} className="grid gap-2 border-b border-white/15 py-5 lg:grid-cols-12 lg:items-baseline">
              <span data-reveal className="text-[9vw] font-medium leading-[1] tracking-[-0.04em] lg:col-span-8 lg:text-[5.2vw]">{s.name}</span>
              <span className="text-lg leading-relaxed text-white/60 lg:col-span-4">{s.detail}</span>
            </li>
          ))}
        </ul>
        <h2 className="mt-28 text-lg text-white/55">How a project runs</h2>
        <ol className="mt-8 grid gap-10 sm:grid-cols-2 xl:grid-cols-4">
          {PROCESS.map((p, i) => (
            <li key={p.name} data-rise className="border-t border-white/25 pt-6">
              <span style={serif} className="text-5xl" aria-hidden="true">{i + 1}</span>
              <span className="mt-6 block text-2xl font-medium">{p.name}</span>
              <span className="mt-2 block text-lg leading-relaxed text-white/60">{p.detail}</span>
            </li>
          ))}
        </ol>
      </section>

      {/* Clients */}
      <section aria-labelledby="clients" className="px-6 py-24 sm:px-12 sm:py-32 xl:px-16">
        <h2 id="clients" data-reveal style={serif} className="text-5xl leading-[0.95] sm:text-7xl">Who we&apos;ve built for</h2>
        <div className="mt-14 grid gap-12 lg:grid-cols-2">
          {CLIENTS.map((c) => (
            <figure key={c.name} data-rise className="grid grid-cols-[9rem_1fr] gap-6 sm:grid-cols-[13rem_1fr]">
              <div className="relative aspect-[4/5] overflow-hidden rounded-sm">
                <Image src={c.photo} alt={c.name} fill sizes="13rem" className="object-cover" />
              </div>
              <figcaption className="self-end">
                <span className="block text-3xl font-medium tracking-[-0.02em]">{c.name}</span>
                <span className="mt-1 block text-base text-black/55">{c.who}</span>
                <span className="mt-5 block text-lg leading-relaxed text-black/70">{c.built}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* Questions */}
      <section aria-labelledby="faq" className="grid gap-12 border-t border-black/15 px-6 py-24 sm:px-12 lg:grid-cols-12 xl:px-16">
        <h2 id="faq" data-reveal className="text-4xl font-medium tracking-[-0.03em] sm:text-5xl lg:col-span-4">Questions people ask</h2>
        <ul className="border-t border-black/15 lg:col-span-8">
          {FAQ.map((f) => (
            <li key={f.q} className="flex items-center justify-between gap-6 border-b border-black/15 py-6">
              <span className="text-2xl">{f.q}</span>
              <Plus className="h-5 w-5 shrink-0" strokeWidth={1.5} aria-hidden="true" />
            </li>
          ))}
        </ul>
      </section>

      {/* Contact finale */}
      <section aria-labelledby="contact" style={{ background: CORAL, color: INK }} className="px-6 pb-10 pt-24 sm:px-12 sm:pt-36 xl:px-16">
        <h2 id="contact" data-reveal style={serif} className="text-[16vw] leading-[0.85] sm:text-[11vw]">Start a project.</h2>
        <p className="mt-8 max-w-lg text-xl leading-relaxed">
          Tell us what your business needs. You&apos;ll get a written, fixed-scope quote before any work starts.
        </p>
        <span className="mt-10 inline-flex items-center gap-3 rounded-full px-8 py-5 text-xl font-medium text-white" style={{ background: INK }}>
          Tell us about it <ArrowUpRight className="h-5 w-5" aria-hidden="true" />
        </span>
        <footer className="mt-28 grid gap-4 border-t border-black/25 pt-6 text-base sm:grid-cols-4">
          <span>Atelier Systems</span>
          <span>Jorhat, Assam, India</span>
          <span>rishav2000roy@gmail.com</span>
          <span className="sm:text-right">&ldquo;Do not despise these small beginnings.&rdquo; Zechariah 4:10</span>
        </footer>
      </section>
    </div>
  );
}
