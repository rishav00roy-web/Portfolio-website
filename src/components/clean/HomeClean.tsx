"use client";

import { useRef } from "react";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { bio, experience, PROFILE, skills } from "@/lib/profile";
import { gsap, SplitText, useGSAP } from "@/lib/gsap";
import { MOTION } from "@/lib/motion";
import Hall from "./Hall";
import { C, sans, serif, usePageMotion } from "./kit";

/*
 * Makeover preview of the homepage (look only). Sharp photos, parallax and
 * scroll motion, no print effects: a full-resolution dusk photo split into
 * sky and ridge with the name standing between them, then the 3D hall of
 * work, the story, the way here, the studio and the contact.
 */

const HD = (k: string) => `/assets/projects/shots/hd/${k}.webp`;
const OLD = (k: string) => `/assets/projects/shots/desktop/${k}.webp`;

const HALL = [
  { title: "Abondhu", kind: "Scrap pickup platform", img: HD("abondhu") },
  { title: "Arcaven Solutions", kind: "Customer support company", img: HD("arcaven") },
  { title: "JD(U) Assam", kind: "Political party site", img: HD("jdu-assam") },
  { title: "Lios lab", kind: "Studio portfolio", img: OLD("lioslab-live") },
  { title: "GGF Studios", kind: "Rural cinema network", img: HD("ggf-studios") },
  { title: "Pheonix", kind: "Streetwear shop", img: HD("pheonix") },
  { title: "Tea Country Holidays", kind: "Travel agency", img: OLD("tea-country-holidays") },
  { title: "Clash Bazar", kind: "Creator store", img: HD("clash-bazar") },
];

export default function HomeClean() {
  const root = useRef<HTMLDivElement>(null);
  usePageMotion(root);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        let split: SplitText | undefined;
        document.fonts.ready.then(() => {
          split = SplitText.create("[data-hero-name]", { type: "chars", mask: "chars", aria: "auto" });
          gsap.set(split.masks, { paddingTop: "0.12em", marginTop: "-0.12em", paddingBottom: "0.18em", marginBottom: "-0.18em" });
          gsap
            .timeline({ defaults: { ease: MOTION.ease } })
            .from("[data-hero-photo]", { scale: 1.12, duration: 2.2, ease: "expo.out" })
            .from(split.chars, { yPercent: 110, duration: 1, stagger: 0.045 }, 0.3)
            .from("[data-hero-line]", { y: MOTION.rise, opacity: 0, duration: MOTION.enter, stagger: MOTION.stagger }, 0.9);
        });
        return () => split?.revert();
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <div ref={root} style={{ ...sans, background: C.paper, color: C.ink }} className="overflow-x-clip">
      <header className="absolute inset-x-0 top-0 z-50 flex items-center justify-between bg-gradient-to-b from-black/60 to-transparent px-6 pb-10 pt-5 text-[#f3efe7] sm:px-12">
        <span style={serif} className="text-xl">Rishav Roy</span>
        <nav className="flex gap-6 text-base sm:gap-9">
          <span className="hidden sm:inline">Work</span>
          <span className="hidden sm:inline">About</span>
          <span>Studio</span>
          <span>Contact</span>
        </nav>
      </header>

      {/* Hero: the photo's sky, the name, then the near ridge sliding over it */}
      <section data-parallax className="relative h-[120dvh] min-h-[680px] overflow-hidden" style={{ background: "#0b0a09" }}>
        <div data-speed="-1.2" className="absolute inset-x-0 -top-[15%] h-[135%]">
          <div data-hero-photo className="absolute inset-0">
            <Image src="/assets/hero/dusk.webp" alt="Hills at dusk" fill priority quality={90} sizes="100vw" className="object-cover object-[50%_22%]" />
          </div>
        </div>
        <div data-speed="-0.4" className="absolute inset-x-0 top-[17%] z-10 px-4 sm:top-[22%]">
          <h1 data-hero-name style={serif} className="whitespace-nowrap text-center text-[19vw] leading-[0.85] tracking-[-0.02em] text-[#1c120b] sm:text-[17vw]">
            Rishav Roy
          </h1>
        </div>
        <div data-speed="0.9" className="absolute inset-x-0 -top-[15%] z-20 h-[135%]">
          <Image src="/assets/hero/ridge.webp" alt="" fill priority quality={90} sizes="100vw" className="object-cover object-[50%_22%]" />
        </div>
        <div className="absolute inset-x-0 bottom-0 z-30 h-1/2 bg-gradient-to-t from-[#0b0a09] via-[#0b0a09]/80 to-transparent" />
        <div className="absolute inset-x-0 bottom-[16%] z-40 grid gap-6 px-6 text-[#f3efe7] sm:grid-cols-12 sm:px-12">
          <p data-hero-line className="max-w-[22ch] text-3xl leading-[1.12] tracking-[-0.01em] sm:col-span-6 sm:text-5xl">
            I build the tools that end manual work.
          </p>
          <p data-hero-line className="text-lg leading-relaxed text-white/80 sm:col-span-3 sm:col-start-10 sm:self-end">
            Developer in Jorhat, Assam, after six years in operations.
          </p>
        </div>
      </section>

      {/* The 3D hall of work */}
      <Hall items={HALL} title="Walk through the work" end="24 projects at Atelier Systems" />

      {/* Story */}
      <section aria-labelledby="about" className="grid gap-12 px-6 py-28 sm:px-12 sm:py-40 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <h2 id="about" className="text-lg" style={{ color: "#b4601c" }}>About</h2>
          <div data-parallax className="relative mt-8 hidden aspect-[3/4] overflow-hidden lg:block">
            <div data-speed="0.5" className="absolute -inset-y-[15%] inset-x-0">
              <Image src="/assets/hero/dusk.webp" alt="" fill sizes="30vw" className="object-cover object-[50%_35%]" />
            </div>
          </div>
        </div>
        <div className="lg:col-span-8">
          <p data-reveal className="text-4xl leading-[1.1] tracking-[-0.02em] sm:text-6xl">{bio[0].replaceAll("**", "")}</p>
          <div className="mt-14 grid gap-8 text-lg leading-relaxed text-black/70 sm:grid-cols-2">
            {bio.slice(1).map((p) => (
              <p key={p.slice(0, 20)} data-rise>{p}</p>
            ))}
          </div>
          <p data-rise className="mt-12 text-base text-black/55">I can do all things through Christ which strengtheneth me. Philippians 4:13</p>
        </div>
      </section>

      {/* The way here */}
      <section aria-labelledby="experience" className="px-6 pb-28 sm:px-12 sm:pb-40">
        <h2 id="experience" data-reveal style={serif} className="text-6xl leading-[0.95] sm:text-8xl">The way here</h2>
        <ol className="mt-14 border-t-2" style={{ borderColor: C.ink }}>
          {experience.map((j) => (
            <li key={j.company} data-rise className="grid gap-2 border-b border-black/15 py-8 sm:grid-cols-12 sm:gap-6">
              <span className="text-base sm:col-span-3" style={{ color: "#b4601c" }}>{j.period}</span>
              <span className="text-3xl font-medium tracking-[-0.02em] sm:col-span-5">{j.role}</span>
              <span className="text-lg text-black/65 sm:col-span-4 sm:text-right">{j.company}</span>
            </li>
          ))}
        </ol>
        <div className="mt-20 grid gap-12 sm:grid-cols-2 xl:grid-cols-4">
          {skills.slice(0, 4).map((g) => (
            <div key={g.category} data-rise className="border-t border-black/15 pt-5">
              <h3 className="text-lg" style={{ color: "#b4601c" }}>{g.category}</h3>
              <p className="mt-3 text-xl leading-relaxed">{g.items.join(", ")}</p>
            </div>
          ))}
        </div>
      </section>

      {/* The studio */}
      <section data-parallax className="relative overflow-hidden px-6 py-24 sm:px-12 sm:py-32" style={{ background: C.blue, color: C.paper }}>
        <div className="grid gap-12 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-5">
            <p className="text-lg text-white/75">Where my client work lives</p>
            <h2 data-reveal style={serif} className="mt-4 text-6xl leading-[0.95] sm:text-8xl">Atelier Systems</h2>
            <p data-rise className="mt-6 max-w-md text-xl leading-relaxed text-white/85">
              My studio. Websites, automation and AI agents for small businesses: 24 projects so far.
            </p>
            <span className="mt-10 inline-flex items-center gap-3 rounded-full px-7 py-4 text-lg font-medium" style={{ background: C.paper, color: C.ink }}>
              Step into the studio <ArrowUpRight className="h-5 w-5" aria-hidden="true" />
            </span>
          </div>
          <div className="relative h-[440px] lg:col-span-7 lg:h-[560px]">
            {["abondhu", "jdu-assam", "arcaven"].map((k, i) => (
              <div
                key={k}
                data-speed={String(0.3 + i * 0.4)}
                className="absolute w-[32%] overflow-hidden rounded-[1.4rem] border-4 border-[#121110] shadow-[0_30px_60px_-20px_rgba(0,0,0,0.6)]"
                style={{ left: `${4 + i * 33}%`, top: `${[6, 20, 2][i]}%`, rotate: `${[-5, 2, 6][i]}deg` }}
              >
                <div className="relative aspect-[390/844]">
                  <Image src={`/assets/projects/shots/mobile/${k}.webp`} alt="" fill sizes="22vw" quality={90} className="object-cover object-top" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact over the dusk */}
      <section data-parallax aria-labelledby="contact" className="relative overflow-hidden px-6 pb-10 pt-32 text-[#f3efe7] sm:px-12 sm:pt-44" style={{ background: "#0b0a09" }}>
        <div data-speed="-0.8" aria-hidden="true" className="absolute inset-x-0 -top-[20%] h-[140%]">
          <Image src="/assets/hero/dusk.webp" alt="" fill sizes="100vw" quality={85} className="object-cover object-[50%_28%] opacity-80" />
        </div>
        <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-b from-black/30 via-black/45 to-black/90" />
        <h2 id="contact" data-reveal style={serif} className="relative text-center text-[15vw] leading-[0.95] sm:text-[10vw]">
          Let&apos;s build something.
        </h2>
        <div className="relative mt-14 flex flex-col items-center gap-5">
          <span className="inline-flex items-center gap-3 rounded-full px-8 py-5 text-xl font-medium" style={{ background: C.paper, color: C.ink }}>
            {PROFILE.email} <ArrowUpRight className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="text-xl text-white/90">{PROFILE.phone}</span>
        </div>
        <footer className="relative mt-40 grid gap-4 border-t border-white/25 pt-6 text-base text-white/85 sm:grid-cols-4">
          <span>Rishav Roy</span>
          <span>{PROFILE.location}</span>
          <span>{PROFILE.socials.map((s) => s.label).join(", ")}</span>
          <span className="sm:text-right">Atelier Systems</span>
        </footer>
      </section>
    </div>
  );
}

