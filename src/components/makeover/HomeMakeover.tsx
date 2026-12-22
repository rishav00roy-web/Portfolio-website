"use client";

import { useRef } from "react";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { bio, certificates, education, experience, PROFILE, skills } from "@/lib/profile";
import { gsap, SplitText, useGSAP } from "@/lib/gsap";
import { MOTION, useEditorialMotion } from "@/lib/motion";

/*
 * Makeover preview of the homepage (look only, nothing here needs to work).
 * Built as editorial chapters: one strong image and a line, the work
 * straight after, the story once the work has earned it, capabilities set
 * large as the handoff, and a lime contact finale.
 */

const INK = "#0f0f0d";
const PAPER = "#efebe2";

const CHAPTERS = [
  { key: "abondhu", title: "Abondhu", kind: "Scrap pickup platform", field: "#3d4733", desk: "abondhu", phone: "abondhu", line: "Doorstep scrap pickup, starting in Jorhat. The site, a dealer sign-up in English and Assamese, and the admin." },
  { key: "arcaven", title: "Arcaven Solutions", kind: "Customer support company", field: "#2d3843", desk: "arcaven", phone: "arcaven", line: "A live demo answers the same message as people, AI or both, and a slider shows the monthly price." },
  { key: "pheonix", title: "Pheonix", kind: "Streetwear shop", field: "#472827", desk: "pheonix", phone: "pheonix", line: "A shop styled after the rapper AJ Shield, with 3D models and a cassette player that plays her songs." },
  { key: "tea", title: "Tea Country Holidays", kind: "Travel agency", field: "#2b423d", desk: "tea-country-holidays", phone: "tea-country-holidays", line: "34 packages across 24 destinations that the owner prices and updates herself." },
];

const CAPABILITIES = ["Websites", "Admin panels", "Automation", "AI agents", "Search and SEO"];

const display = { fontFamily: "'Supreme', sans-serif" } as const;
const serif = { fontFamily: "'Melodrama', Georgia, serif" } as const;

export default function HomeMakeover() {
  const root = useRef<HTMLDivElement>(null);
  useEditorialMotion(root);

  // The one hero moment: the name rises, then the picture opens.
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        let split: SplitText | undefined;
        const run = () => {
          split = SplitText.create("[data-hero-name]", { type: "chars", mask: "chars", aria: "auto" });
          gsap
            .timeline({ defaults: { ease: MOTION.ease } })
            .from(split.chars, { yPercent: 110, duration: 1, stagger: 0.04 })
            .from("[data-hero-image]", { clipPath: "inset(0% 0% 100% 0%)", duration: 1.2, ease: "expo.out" }, 0.35)
            .from("[data-hero-line]", { y: MOTION.rise, opacity: 0, duration: MOTION.enter, stagger: MOTION.stagger }, 0.8);
        };
        document.fonts.ready.then(run);
        return () => split?.revert();
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <div ref={root} style={{ ...display, background: INK, color: PAPER }} className="min-h-dvh">
      {/* Header: identity left, compact navigation at the far edge */}
      <header className="fixed inset-x-0 top-0 z-40 flex items-center justify-between px-6 py-5 mix-blend-difference sm:px-12 xl:px-16">
        <span style={serif} className="text-xl text-white">Rishav Roy</span>
        <nav className="flex gap-6 text-base text-white/85 sm:gap-9">
          <span className="hidden sm:inline">Work</span>
          <span className="hidden sm:inline">About</span>
          <span>Studio</span>
          <span>Contact</span>
        </nav>
      </header>

      {/* Hero: the name, one image, one line */}
      <section className="px-6 pt-24 sm:px-12 sm:pt-28 xl:px-16">
        <h1 data-hero-name style={serif} className="whitespace-nowrap text-[17vw] leading-[0.82] tracking-[-0.02em] sm:text-[15vw]">
          Rishav Roy
        </h1>
        <div data-hero-image className="relative mt-6 aspect-[4/5] overflow-hidden rounded-sm sm:mt-8 sm:aspect-[21/9]">
          <Image src="/assets/hero-bg.jpg" alt="Hills at dusk over Assam" fill priority sizes="100vw" className="object-cover object-[50%_60%]" />
        </div>
        <div className="grid gap-6 pb-24 pt-8 sm:grid-cols-12 sm:pb-32">
          <p data-hero-line className="max-w-[26ch] text-3xl leading-[1.15] tracking-[-0.01em] sm:col-span-7 sm:text-4xl">
            Six years in operations. Now I build the tools that end manual work.
          </p>
          <p data-hero-line className="text-lg leading-relaxed text-white/55 sm:col-span-3 sm:col-start-10">
            Developer in Jorhat, Assam. Websites, admin panels and AI agents for businesses that want less busywork.
          </p>
        </div>
      </section>

      {/* Selected work: each project a new cover */}
      <section aria-labelledby="work" className="pb-6">
        <div className="flex items-end justify-between px-6 pb-10 sm:px-12 xl:px-16">
          <h2 id="work" data-reveal className="text-5xl font-medium tracking-[-0.03em] sm:text-7xl">Selected work</h2>
          <span className="hidden text-lg text-white/55 sm:inline">24 projects at Atelier Systems</span>
        </div>
        {CHAPTERS.map((c, i) => (
          <article key={c.key} style={{ background: c.field }} className="relative">
            <div className="grid gap-10 px-6 py-16 sm:px-12 sm:py-24 lg:grid-cols-12 lg:items-end xl:px-16">
              <div className="lg:col-span-4">
                <p className="text-lg text-white/60">{String(i + 1).padStart(2, "0")}</p>
                <h3 data-reveal className="mt-4 text-5xl font-medium leading-[0.95] tracking-[-0.03em] sm:text-6xl xl:text-7xl">{c.title}</h3>
                <p data-rise className="mt-6 max-w-sm text-lg leading-relaxed text-white/75">{c.line}</p>
                <dl data-rise className="mt-10 grid grid-cols-[6rem_1fr] gap-y-2 border-t border-white/20 pt-5 text-base">
                  <dt className="text-white/55">Type</dt>
                  <dd>{c.kind}</dd>
                  <dt className="text-white/55">Role</dt>
                  <dd>Design and build</dd>
                </dl>
                <span className="mt-8 inline-flex items-center gap-2 border-b border-white/40 pb-1 text-lg">
                  Visit site <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </span>
              </div>
              <div className="relative lg:col-span-8">
                <div data-panel className="relative aspect-[16/10] overflow-hidden rounded-sm bg-black/20">
                  <Image src={`/assets/projects/shots/desktop/${c.desk}.webp`} alt={`${c.title}, home page`} fill sizes="(max-width: 1023px) 100vw, 60vw" className="object-cover object-top" />
                </div>
                <div className="absolute -bottom-8 right-4 w-[24%] overflow-hidden rounded-[1.2rem] border-[3px] border-black/70 shadow-[0_20px_40px_-20px_rgba(0,0,0,0.7)] sm:right-8 sm:w-[18%]">
                  <div className="relative aspect-[390/844]">
                    <Image src={`/assets/projects/shots/mobile/${c.phone}.webp`} alt={`${c.title}, on a phone`} fill sizes="20vw" className="object-cover object-top" />
                  </div>
                </div>
              </div>
            </div>
          </article>
        ))}
        <div className="flex items-center justify-between border-b border-white/15 px-6 py-10 sm:px-12 xl:px-16">
          <span className="text-2xl tracking-[-0.01em] sm:text-3xl">All 24 projects live at Atelier Systems, my studio</span>
          <ArrowUpRight className="h-8 w-8 shrink-0" aria-hidden="true" />
        </div>
      </section>

      {/* The story, after the work */}
      <section aria-labelledby="about" className="grid gap-12 px-6 py-28 sm:px-12 sm:py-40 lg:grid-cols-12 xl:px-16">
        <div className="lg:col-span-4">
          <h2 id="about" className="text-lg text-white/55">About</h2>
          <p className="mt-6 max-w-xs text-base leading-relaxed text-white/45">
            I can do all things through Christ which strengtheneth me. Philippians 4:13
          </p>
        </div>
        <div className="lg:col-span-8">
          <p data-reveal className="text-4xl leading-[1.1] tracking-[-0.02em] sm:text-5xl xl:text-6xl">
            {bio[0].replaceAll("**", "")}
          </p>
          <div className="mt-14 grid gap-8 text-lg leading-relaxed text-white/65 sm:grid-cols-2">
            {bio.slice(1).map((p) => (
              <p key={p.slice(0, 20)} data-rise>{p}</p>
            ))}
          </div>
        </div>
      </section>

      {/* Experience as an index */}
      <section aria-labelledby="experience" className="px-6 pb-28 sm:px-12 sm:pb-40 xl:px-16">
        <h2 id="experience" data-reveal className="text-5xl font-medium tracking-[-0.03em] sm:text-7xl">Experience</h2>
        <ol className="mt-12 border-t border-white/15">
          {experience.map((j) => (
            <li key={j.company} data-rise className="grid gap-2 border-b border-white/15 py-8 sm:grid-cols-12 sm:gap-6">
              <span className="text-base text-white/50 sm:col-span-3">{j.period}</span>
              <span className="text-2xl tracking-[-0.01em] sm:col-span-5 sm:text-3xl">{j.role}</span>
              <span className="text-lg text-white/65 sm:col-span-4 sm:text-right">{j.company}</span>
            </li>
          ))}
        </ol>
        <div className="mt-20 grid gap-12 sm:grid-cols-2 xl:grid-cols-3">
          {skills.slice(0, 3).map((g) => (
            <div key={g.category} data-rise>
              <h3 className="text-lg text-white/55">{g.category}</h3>
              <p className="mt-3 text-xl leading-relaxed">{g.items.join(", ")}</p>
            </div>
          ))}
          <div data-rise>
            <h3 className="text-lg text-white/55">Studies</h3>
            <p className="mt-3 text-xl leading-relaxed">{education[0].degree}, {education[0].school}</p>
          </div>
          <div data-rise>
            <h3 className="text-lg text-white/55">Certificates</h3>
            <p className="mt-3 text-xl leading-relaxed">{certificates.slice(0, 3).map((c) => c.title).join(", ")}</p>
          </div>
        </div>
      </section>

      {/* Capabilities, set large: the handoff to contact */}
      <section aria-labelledby="does" className="border-t border-white/15 px-6 py-20 sm:px-12 sm:py-28 xl:px-16">
        <h2 id="does" className="text-lg text-white/55">What I build</h2>
        <ul className="mt-8">
          {CAPABILITIES.map((c) => (
            <li key={c} className="border-b border-white/10 py-2">
              <span data-reveal className="block text-[13vw] font-medium leading-[1] tracking-[-0.04em] text-white/90 sm:text-[8vw]">{c}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* Contact finale: one signal colour, one action */}
      <section aria-labelledby="contact" style={{ background: "#CDF22B", color: INK }} className="px-6 pb-10 pt-24 sm:px-12 sm:pt-36 xl:px-16">
        <h2 id="contact" data-reveal style={serif} className="text-[16vw] leading-[0.85] tracking-[-0.02em] sm:text-[11vw]">
          Let&apos;s build something.
        </h2>
        <div className="mt-14 flex flex-wrap items-center justify-between gap-8">
          <span className="inline-flex items-center gap-3 rounded-full px-8 py-5 text-xl font-medium" style={{ background: INK, color: "#CDF22B" }}>
            {PROFILE.email} <ArrowUpRight className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="text-xl">{PROFILE.phone}</span>
        </div>
        <footer className="mt-28 grid gap-4 border-t border-black/20 pt-6 text-base sm:grid-cols-4">
          <span>Rishav Roy</span>
          <span>{PROFILE.location}</span>
          <span>{PROFILE.socials.map((s) => s.label).join(", ")}</span>
          <span className="sm:text-right">Atelier Systems</span>
        </footer>
      </section>
    </div>
  );
}
