"use client";

import { useRef } from "react";
import Image from "next/image";
import { ArrowUpRight, Plus } from "lucide-react";
import { ARCAVEN_SITE, FAQ, FEATURED_SITE, LIOS_SITES, OWN_DOMAIN_SITES, PROCESS, SERVICES } from "@/lib/studio";
import { gsap, SplitText, useGSAP } from "@/lib/gsap";
import { MOTION } from "@/lib/motion";
import { Band, PRINT, Resolve, usePrintMotion } from "./kit";

/*
 * Makeover preview of /atelier, from scratch (look only). The same print
 * kit as the homepage in the studio's own ink: cobalt blue on cream. The
 * hero stacks three halftone prints of real builds at different depths;
 * they part and develop into colour as you scroll.
 */

const BLUE = PRINT.blue;
const host = (href: string) => new URL(href).hostname.replace(/^www\./, "");
const desk = (k: string) => `/assets/projects/shots/desktop/${k}.webp`;
const lios = LIOS_SITES[0];
const jdu = OWN_DOMAIN_SITES[0];

const COVERS = [
  { title: FEATURED_SITE.title, kind: FEATURED_SITE.kind, text: FEATURED_SITE.description, href: FEATURED_SITE.href, key: "abondhu" },
  { title: lios.title, kind: lios.kind, text: lios.description, href: lios.href, key: "lioslab-live" },
  { title: ARCAVEN_SITE.title, kind: ARCAVEN_SITE.kind, text: ARCAVEN_SITE.description, href: ARCAVEN_SITE.href, key: "arcaven" },
  { title: jdu.title, kind: jdu.kind, text: jdu.description, href: jdu.href, key: "jdu-assam" },
  { title: "Pheonix", kind: "Streetwear shop", text: "A streetwear shop from Jorhat, styled after the rapper AJ Shield, with 3D models and a cassette player that plays her songs.", href: "https://pheonix-ashy.vercel.app", key: "pheonix" },
];

const ARCHIVE = [
  ...LIOS_SITES.slice(1).map((s) => ({ title: s.title, kind: s.kind, img: desk(s.shot ?? s.key) })),
  { title: "byrishav.online", kind: "Portfolio and studio site", img: desk("personal-portfolio-v2") },
  { title: "Tea Country Holidays", kind: "Travel agency", img: desk("tea-country-holidays") },
  { title: "IQ Iron Fitness", kind: "Gym membership system", img: "/assets/projects/gym-online-1.webp" },
  { title: "Clash Bazar", kind: "Creator store", img: desk("clash-bazar") },
  { title: "Infinity Greens", kind: "Microgreens farm", img: desk("microgreens-site") },
  { title: "TruWest", kind: "Mortgage broker", img: desk("truwest-company-page") },
  { title: "Roy Group & Co", kind: "Weddings and events", img: desk("roy-and-co-website") },
  { title: "Willchris Kennels", kind: "Dog boarding and grooming", img: desk("chriskennelsite") },
];

const PRODUCTS = [
  { title: "Invoice reader", kind: "AI tool", text: "Reads invoices and receipts and pulls out the vendor, date and amounts." },
  { title: "Support agent", kind: "AI agent", text: "Answers customers from your own information, and hands over to a person when it should." },
  { title: "Job tracker", kind: "AI agent", text: "Scores listings from 54 sites and moves each application when an email arrives." },
  { title: "Gym CRM", kind: "Offline-first tool", text: "Reads sign-up forms with the camera and keeps everything on the device until the signal returns." },
];

const CLIENTS = [
  { name: "AJ Shield", who: "Assamese rapper from Jorhat", photo: "/assets/clients/aj-shield-portrait.webp", print: "/assets/print/aj-ht.webp", built: "Pheonix, her streetwear shop, with a cassette player that plays her songs." },
  { name: "V7 CLASH", who: "Clash of Clans YouTuber", photo: "/assets/clients/v7clash-owner.webp", print: "/assets/print/v7-ht.webp", built: "Clash Bazar, the channel's store, with payments held until each order is done." },
];

const sans = { fontFamily: "'Supreme', sans-serif" } as const;
const serif = { fontFamily: "'Melodrama', Georgia, serif" } as const;

export default function AtelierPrint() {
  const root = useRef<HTMLDivElement>(null);
  usePrintMotion(root);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        let split: SplitText | undefined;
        document.fonts.ready.then(() => {
          split = SplitText.create("[data-hero-title]", { type: "chars", mask: "chars", aria: "auto" });
          gsap.set(split.masks, { paddingTop: "0.12em", marginTop: "-0.12em", paddingBottom: "0.18em", marginBottom: "-0.18em" });
          gsap
            .timeline({ defaults: { ease: MOTION.ease } })
            .from(split.chars, { yPercent: 110, duration: 1, stagger: 0.035 })
            .from("[data-hero-print]", { y: 120, opacity: 0, duration: 1.3, stagger: 0.12, ease: "expo.out" }, 0.3);
        });
        return () => split?.revert();
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <div ref={root} style={{ ...sans, background: PRINT.paper, color: PRINT.ink }} className="overflow-x-clip">
      <header className="flex items-center justify-between px-6 py-5 sm:px-12">
        <span className="flex items-center gap-3">
          <Image src="/brand/atelier-monogram.webp" alt="" width={357} height={292} className="h-auto w-8 [filter:brightness(0)]" />
          <span className="text-lg font-medium">Atelier Systems</span>
        </span>
        <nav className="flex items-center gap-6 text-base sm:gap-9">
          <span className="hidden sm:inline">Work</span>
          <span className="hidden sm:inline">Services</span>
          <span className="hidden sm:inline">Rishav Roy</span>
          <span className="rounded-full px-5 py-2.5 font-medium text-white" style={{ background: BLUE }}>Start a project</span>
        </nav>
      </header>

      {/* Hero: the name, and three prints of real builds at three depths */}
      <section data-parallax className="relative min-h-[110dvh] overflow-hidden px-6 pt-10 sm:px-12">
        <div aria-hidden="true" className="absolute -right-[20vw] -top-[10vw] w-[80vw] max-w-[1000px] opacity-90">
          <div data-speed="-0.5" className="relative aspect-square">
            <Image src="/assets/print/sun-blue.webp" alt="" fill priority sizes="80vw" />
          </div>
        </div>
        <h1 data-hero-title style={{ ...serif, color: BLUE }} className="relative z-10 text-[19vw] leading-[0.8] tracking-[-0.02em] sm:text-[15vw]">
          Atelier
          <br />
          Systems
        </h1>
        <p className="relative z-10 mt-8 max-w-md text-xl leading-relaxed">
          Websites, automations and AI tools for growing businesses. A small studio in Jorhat, Assam, run by Rishav Roy.
        </p>
        <div className="relative z-0 mt-12 h-[80vw] sm:mt-16 sm:h-[52vw]">
          {[
            { k: "abondhu", s: "0.2", pos: "sm:left-[30%] sm:top-[0%] sm:w-[56%] left-[6%] top-[0%] w-[88%]", r: "-2deg" },
            { k: "arcaven", s: "0.7", pos: "sm:left-[2%] sm:top-[34%] sm:w-[38%] left-0 top-[30%] w-[62%]", r: "3deg" },
            { k: "pheonix", s: "1.2", pos: "sm:left-[60%] sm:top-[46%] sm:w-[36%] left-[36%] top-[52%] w-[60%]", r: "-4deg" },
          ].map((p) => (
            <div key={p.k} data-hero-print className={`absolute ${p.pos}`} style={{ rotate: p.r }}>
              <div data-speed={p.s}>
                <Resolve shot={desk(p.k)} print={`/assets/print/shot-${p.k}.webp`} alt="" sizes="50vw" className="rounded-sm shadow-[0_30px_60px_-25px_rgba(20,18,16,0.55)]" />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Covers */}
      <Band tone="blue" />
      <section aria-labelledby="work" className="px-6 pb-28 pt-8 sm:px-12" style={{ background: BLUE, color: PRINT.paper }}>
        <div className="flex items-end justify-between">
          <h2 id="work" data-reveal style={serif} className="text-6xl leading-[0.9] sm:text-9xl">Work</h2>
          <span className="text-lg text-white/70">{COVERS.length + ARCHIVE.length + PRODUCTS.length} projects</span>
        </div>
        <div className="mt-16 space-y-28 sm:space-y-36">
          {COVERS.map((c, i) => (
            <article data-parallax key={c.key} className="grid gap-8 lg:grid-cols-12 lg:items-center">
              <div className={`lg:col-span-7 ${i % 2 ? "lg:order-2 lg:col-start-6" : ""}`}>
                <Resolve shot={desk(c.key)} print={`/assets/print/shot-${c.key}.webp`} alt={`${c.title}, home page`} sizes="(max-width: 1023px) 100vw, 58vw" className="rounded-sm" />
              </div>
              <div data-speed="0.35" className={`lg:col-span-4 ${i % 2 ? "lg:order-1 lg:col-start-1" : "lg:col-start-9"}`}>
                <p className="text-base text-white/65">{String(i + 1).padStart(2, "0")} / {c.kind}</p>
                <h3 data-reveal className="mt-3 text-5xl font-medium leading-[0.95] tracking-[-0.035em] sm:text-6xl">{c.title}</h3>
                <p data-rise className="mt-5 text-lg leading-relaxed text-white/80">{c.text}</p>
                <span className="mt-6 inline-flex items-center gap-2 border-b border-white/50 pb-1 text-lg">
                  {host(c.href)} <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </span>
              </div>
            </article>
          ))}
        </div>
      </section>
      <Band tone="blue" flip />

      {/* Archive */}
      <section aria-labelledby="archive" className="px-6 py-20 sm:px-12 sm:py-28">
        <h2 id="archive" data-reveal style={serif} className="text-5xl leading-[0.95] sm:text-7xl">More websites</h2>
        <ul className="mt-12 grid gap-x-6 gap-y-14 sm:grid-cols-2 xl:grid-cols-3">
          {ARCHIVE.map((a, i) => (
            <li key={a.title} data-rise data-parallax>
              <div className="relative aspect-[16/10] overflow-hidden rounded-sm bg-black/5">
                <div data-speed={String(0.12 + (i % 3) * 0.06)} className="absolute -inset-y-[8%] inset-x-0">
                  <Image src={a.img} alt={`${a.title}, home page`} fill sizes="(max-width: 639px) 100vw, 33vw" className="object-cover object-top" />
                </div>
              </div>
              <div className="mt-4 flex items-baseline justify-between gap-4 border-t-2 pt-3" style={{ borderColor: PRINT.ink }}>
                <span className="text-xl font-medium">{a.title}</span>
                <span className="truncate text-base text-black/55">{a.kind}</span>
              </div>
            </li>
          ))}
        </ul>

        <h2 data-reveal style={serif} className="mt-28 text-5xl leading-[0.95] sm:text-7xl">AI and products</h2>
        <ul className="mt-10 border-t-2" style={{ borderColor: PRINT.ink }}>
          {PRODUCTS.map((p) => (
            <li key={p.title} data-rise className="grid gap-2 border-b border-black/20 py-7 sm:grid-cols-12 sm:gap-6">
              <span className="text-3xl font-medium tracking-[-0.02em] sm:col-span-4">{p.title}</span>
              <span className="text-base sm:col-span-2 sm:pt-2" style={{ color: BLUE }}>{p.kind}</span>
              <span className="text-lg leading-relaxed text-black/65 sm:col-span-6">{p.text}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* Services on ink */}
      <Band tone="ink" />
      <section aria-labelledby="services" className="px-6 pb-24 pt-6 sm:px-12 sm:pb-32" style={{ background: PRINT.ink, color: PRINT.paper }}>
        <h2 id="services" className="text-lg text-white/55">What we build</h2>
        <ul className="mt-8">
          {SERVICES.map((s) => (
            <li key={s.name} className="grid gap-2 border-b border-white/15 py-5 lg:grid-cols-12 lg:items-baseline">
              <span data-reveal className="text-[9vw] font-medium leading-[1] tracking-[-0.04em] lg:col-span-8 lg:text-[5vw]">{s.name}</span>
              <span className="text-lg leading-relaxed text-white/60 lg:col-span-4">{s.detail}</span>
            </li>
          ))}
        </ul>
        <h2 className="mt-28 text-lg text-white/55">How a project runs</h2>
        <ol className="mt-8 grid gap-10 sm:grid-cols-2 xl:grid-cols-4">
          {PROCESS.map((p, i) => (
            <li key={p.name} data-rise className="border-t border-white/25 pt-6">
              <span style={{ ...serif, color: "#8fa6ff" }} className="text-6xl" aria-hidden="true">{i + 1}</span>
              <span className="mt-6 block text-2xl font-medium">{p.name}</span>
              <span className="mt-2 block text-lg leading-relaxed text-white/60">{p.detail}</span>
            </li>
          ))}
        </ol>
      </section>
      <Band tone="ink" flip />

      {/* Clients: halftone portraits develop into photos */}
      <section aria-labelledby="clients" className="px-6 py-20 sm:px-12 sm:py-28">
        <h2 id="clients" data-reveal style={serif} className="text-5xl leading-[0.95] sm:text-7xl">Who we&apos;ve built for</h2>
        <div className="mt-14 grid gap-14 lg:grid-cols-2">
          {CLIENTS.map((c) => (
            <figure key={c.name} className="grid grid-cols-[9rem_1fr] gap-6 sm:grid-cols-[15rem_1fr]">
              <div data-resolve className="relative aspect-square overflow-hidden rounded-sm">
                <div data-shot className="absolute inset-0">
                  <Image src={c.photo} alt={c.name} fill sizes="15rem" className="object-cover" />
                </div>
                <div data-ht className="absolute inset-0 opacity-0 motion-safe:opacity-100">
                  <Image src={c.print} alt="" fill sizes="15rem" className="object-cover" />
                </div>
              </div>
              <figcaption className="self-end">
                <span className="block text-3xl font-medium tracking-[-0.02em]">{c.name}</span>
                <span className="mt-1 block text-base" style={{ color: BLUE }}>{c.who}</span>
                <span className="mt-5 block text-lg leading-relaxed text-black/65">{c.built}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* Questions */}
      <section aria-labelledby="faq" className="grid gap-12 px-6 pb-24 sm:px-12 lg:grid-cols-12">
        <h2 id="faq" data-reveal style={serif} className="text-5xl leading-[0.95] sm:text-6xl lg:col-span-4">Questions people ask</h2>
        <ul className="border-t-2 lg:col-span-8" style={{ borderColor: PRINT.ink }}>
          {FAQ.map((f) => (
            <li key={f.q} data-rise className="flex items-center justify-between gap-6 border-b border-black/20 py-6">
              <span className="text-2xl">{f.q}</span>
              <Plus className="h-5 w-5 shrink-0" style={{ color: BLUE }} strokeWidth={1.5} aria-hidden="true" />
            </li>
          ))}
        </ul>
      </section>

      {/* Contact */}
      <Band tone="blue" />
      <section data-parallax aria-labelledby="contact" className="relative overflow-hidden px-6 pb-10 pt-20 sm:px-12 sm:pt-32" style={{ background: BLUE, color: PRINT.paper }}>
        <div aria-hidden="true" className="absolute left-1/2 top-[20%] w-[90vw] max-w-[1100px] -translate-x-1/2 opacity-60 mix-blend-screen">
          <div data-grow className="relative aspect-square">
            <Image src="/assets/print/sun-blue.webp" alt="" fill sizes="90vw" />
          </div>
        </div>
        <h2 id="contact" data-reveal style={serif} className="relative text-center text-[16vw] leading-[0.85] sm:text-[11vw]">Start a project.</h2>
        <p className="relative mx-auto mt-8 max-w-lg text-center text-xl leading-relaxed text-white/85">
          Tell us what your business needs. You&apos;ll get a written, fixed-scope quote before any work starts.
        </p>
        <div className="relative mt-10 flex justify-center">
          <span className="inline-flex items-center gap-3 rounded-full px-8 py-5 text-xl font-medium" style={{ background: PRINT.paper, color: PRINT.ink }}>
            Tell us about it <ArrowUpRight className="h-5 w-5" aria-hidden="true" />
          </span>
        </div>
        <footer className="relative mt-40 grid gap-4 border-t border-white/25 pt-6 text-base text-white/75 sm:grid-cols-4">
          <span>Atelier Systems</span>
          <span>Jorhat, Assam, India</span>
          <span>{"rishav2000roy@gmail.com"}</span>
          <span className="sm:text-right">&ldquo;Do not despise these small beginnings.&rdquo; Zechariah 4:10</span>
        </footer>
      </section>
    </div>
  );
}
