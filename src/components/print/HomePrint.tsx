"use client";

import { useRef } from "react";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { bio, experience, PROFILE, skills } from "@/lib/profile";
import { gsap, SplitText, useGSAP } from "@/lib/gsap";
import { MOTION } from "@/lib/motion";
import { Band, PRINT, Resolve, usePrintMotion } from "./kit";

/*
 * Makeover preview of the homepage, from scratch (look only).
 * A risograph print: the hills at dusk rebuilt as halftone layers that
 * part as you scroll, the name standing between them, then cream paper,
 * ink and one red. Work develops from halftone into colour on the way up.
 */

const WORK = [
  { key: "abondhu", title: "Abondhu", kind: "Scrap pickup platform", line: "Doorstep scrap pickup, starting in Jorhat. The site, a dealer sign-up in English and Assamese, and the admin." },
  { key: "arcaven", title: "Arcaven Solutions", kind: "Customer support company", line: "A live demo answers the same message as people, AI or both." },
  { key: "pheonix", title: "Pheonix", kind: "Streetwear shop", line: "Styled after the rapper AJ Shield, with 3D models and a cassette player that plays her songs." },
  { key: "tea-country-holidays", title: "Tea Country Holidays", kind: "Travel agency", line: "34 packages across 24 destinations that the owner prices herself." },
];

const sans = { fontFamily: "'Supreme', sans-serif" } as const;
const serif = { fontFamily: "'Melodrama', Georgia, serif" } as const;

export default function HomePrint() {
  const root = useRef<HTMLDivElement>(null);
  usePrintMotion(root);

  // Hero: the name prints letter by letter, the layers settle into place.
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
            .from("[data-layer]", { yPercent: 12, opacity: 0, duration: 1.4, stagger: 0.12, ease: "expo.out" })
            .from(split.chars, { yPercent: 110, duration: 1, stagger: 0.045 }, 0.4)
            .from("[data-hero-line]", { y: MOTION.rise, opacity: 0, duration: MOTION.enter, stagger: MOTION.stagger }, 1);
        });
        return () => split?.revert();
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <div ref={root} style={{ ...sans, background: PRINT.paper, color: PRINT.ink }} className="overflow-x-clip">
      <header className="fixed inset-x-0 top-0 z-40 flex items-center justify-between px-6 py-5 text-[#f2ebdd] mix-blend-difference sm:px-12">
        <span style={serif} className="text-xl">Rishav Roy</span>
        <nav className="flex gap-6 text-base sm:gap-9">
          <span className="hidden sm:inline">Work</span>
          <span className="hidden sm:inline">About</span>
          <span>Studio</span>
          <span>Contact</span>
        </nav>
      </header>

      {/* Hero: four layers at four depths */}
      <section data-parallax className="relative h-[115dvh] min-h-[640px] overflow-hidden" style={{ background: "#131010" }}>
        <div data-layer className="absolute inset-0">
          <div data-speed="-0.6" className="absolute inset-x-0 -top-[10%] h-[130%]">
            <Image src="/assets/print/sky.webp" alt="" fill priority sizes="100vw" className="object-cover object-[50%_20%]" />
          </div>
        </div>
        <div data-layer className="absolute inset-0">
          <div data-speed="-0.25" className="absolute inset-x-0 top-[2%] h-[130%]">
            <Image src="/assets/print/ridge-far.webp" alt="" fill sizes="100vw" className="object-cover object-[50%_10%]" />
          </div>
        </div>
        <div className="absolute inset-x-0 top-[24%] z-10 px-6 sm:top-[20%] sm:px-12">
          <h1 data-speed="0.5" data-hero-name style={serif} className="whitespace-nowrap text-center text-[18vw] leading-[0.8] tracking-[-0.02em] text-[#1a0f0c]">
            Rishav Roy
          </h1>
        </div>
        <div data-layer className="absolute inset-0 z-20">
          <div data-speed="0.35" className="absolute inset-x-0 top-[-4%] h-[130%]">
            <Image src="/assets/print/ridge.webp" alt="Halftone hills of Assam at dusk" fill sizes="100vw" className="object-cover object-[50%_10%]" />
          </div>
        </div>
        <div className="absolute inset-x-0 bottom-[20%] z-30 grid gap-6 px-6 text-[#f2ebdd] sm:grid-cols-12 sm:px-12">
          <p data-hero-line className="max-w-[22ch] text-3xl leading-[1.12] tracking-[-0.01em] sm:col-span-6 sm:text-4xl">
            I build the tools that end manual work.
          </p>
          <p data-hero-line className="text-lg leading-relaxed text-white/60 sm:col-span-3 sm:col-start-10">
            Developer in Jorhat, Assam, after six years in operations.
          </p>
        </div>
        <div className="absolute inset-x-0 bottom-0 z-30">
          <Band tone="paper" />
        </div>
      </section>

      {/* Work: each develops from halftone into colour */}
      <section aria-labelledby="work" className="px-6 pb-24 pt-16 sm:px-12 sm:pb-36">
        <div className="flex items-end justify-between">
          <h2 id="work" data-reveal style={serif} className="text-6xl leading-[0.9] sm:text-8xl">Selected work</h2>
          <span className="hidden text-lg text-black/55 sm:inline">From Atelier Systems, my studio</span>
        </div>
        <div className="mt-16 space-y-28 sm:space-y-40">
          {WORK.map((w, i) => (
            <article data-parallax key={w.key} className="grid gap-8 lg:grid-cols-12 lg:items-end">
              <div className={`lg:col-span-8 ${i % 2 ? "lg:order-2 lg:col-start-5" : ""}`}>
                <Resolve
                  shot={`/assets/projects/shots/desktop/${w.key}.webp`}
                  print={`/assets/print/shot-${w.key}.webp`}
                  alt={`${w.title}, home page`}
                  sizes="(max-width: 1023px) 100vw, 66vw"
                  className="rounded-sm"
                />
              </div>
              <div data-speed="0.4" className={`lg:col-span-4 ${i % 2 ? "lg:order-1 lg:col-start-1" : ""}`}>
                <p className="text-base" style={{ color: PRINT.red }}>{String(i + 1).padStart(2, "0")} / {w.kind}</p>
                <h3 data-reveal className="mt-3 text-5xl font-medium leading-[0.95] tracking-[-0.035em] sm:text-6xl">{w.title}</h3>
                <p data-rise className="mt-5 max-w-sm text-lg leading-relaxed text-black/65">{w.line}</p>
                <span className="mt-6 inline-flex items-center gap-2 border-b border-black/40 pb-1 text-lg">
                  Visit site <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </span>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Story on ink, with a halftone sun rising behind it */}
      <Band tone="ink" />
      <section data-parallax aria-labelledby="about" className="relative overflow-hidden px-6 pb-28 pt-10 sm:px-12 sm:pb-40" style={{ background: PRINT.ink, color: PRINT.paper }}>
        <div data-speed="-0.8" aria-hidden="true" className="absolute -right-[25vw] -top-[10%] w-[60vw] max-w-[800px] opacity-40">
          <div data-grow className="relative aspect-square">
            <Image src="/assets/print/sun-red.webp" alt="" fill sizes="70vw" />
          </div>
        </div>
        <div className="relative grid gap-12 lg:grid-cols-12">
          <h2 id="about" className="text-lg text-white/55 lg:col-span-3">About</h2>
          <div className="lg:col-span-8">
            <p data-reveal className="text-4xl leading-[1.08] tracking-[-0.02em] sm:text-6xl">{bio[0].replaceAll("**", "")}</p>
            <div className="mt-14 grid gap-8 text-lg leading-relaxed text-white/65 sm:grid-cols-2">
              {bio.slice(1).map((p) => (
                <p key={p.slice(0, 20)} data-rise>{p}</p>
              ))}
            </div>
            <p data-rise className="mt-12 text-base text-white/45">I can do all things through Christ which strengtheneth me. Philippians 4:13</p>
          </div>
        </div>
      </section>
      <Band tone="ink" flip />

      {/* Experience */}
      <section aria-labelledby="experience" className="px-6 py-20 sm:px-12 sm:py-28">
        <h2 id="experience" data-reveal style={serif} className="text-6xl leading-[0.9] sm:text-8xl">The way here</h2>
        <ol className="mt-14 border-t-2" style={{ borderColor: PRINT.ink }}>
          {experience.map((j) => (
            <li key={j.company} data-rise className="group grid gap-2 border-b border-black/20 py-8 sm:grid-cols-12 sm:gap-6">
              <span className="text-base sm:col-span-3" style={{ color: PRINT.red }}>{j.period}</span>
              <span className="text-3xl font-medium tracking-[-0.02em] sm:col-span-5">{j.role}</span>
              <span className="text-lg text-black/60 sm:col-span-4 sm:text-right">{j.company}</span>
            </li>
          ))}
        </ol>
        <div className="mt-20 grid gap-12 sm:grid-cols-2 xl:grid-cols-4">
          {skills.slice(0, 4).map((g) => (
            <div key={g.category} data-rise className="border-t border-black/20 pt-5">
              <h3 className="text-lg" style={{ color: PRINT.red }}>{g.category}</h3>
              <p className="mt-3 text-xl leading-relaxed">{g.items.join(", ")}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Studio door */}
      <section data-parallax className="relative overflow-hidden px-6 py-24 sm:px-12 sm:py-32" style={{ background: PRINT.red, color: PRINT.paper }}>
        <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-6">
            <p className="text-lg text-white/75">Where my client work lives</p>
            <h2 data-reveal style={serif} className="mt-4 text-6xl leading-[0.9] sm:text-8xl">Atelier Systems</h2>
            <p data-rise className="mt-6 max-w-md text-xl leading-relaxed text-white/85">
              My studio. Websites, automation and AI agents for small businesses: 24 projects and counting.
            </p>
            <span className="mt-10 inline-flex items-center gap-3 rounded-full px-7 py-4 text-lg font-medium" style={{ background: PRINT.paper, color: PRINT.ink }}>
              Step into the studio <ArrowUpRight className="h-5 w-5" aria-hidden="true" />
            </span>
          </div>
          <div className="relative h-[420px] lg:col-span-6 lg:h-[520px]">
            {["abondhu", "jdu-assam", "arcaven"].map((k, i) => (
              <div
                key={k}
                data-speed={String(0.3 + i * 0.35)}
                className="absolute w-[34%] overflow-hidden rounded-[1.2rem] border-[3px] shadow-[0_24px_50px_-20px_rgba(0,0,0,0.5)]"
                style={{ left: `${6 + i * 31}%`, top: `${[8, 22, 4][i]}%`, borderColor: PRINT.ink, rotate: `${[-4, 2, 5][i]}deg` }}
              >
                <div className="relative aspect-[390/844]">
                  <Image src={`/assets/projects/shots/mobile/${k}.webp`} alt="" fill sizes="20vw" className="object-cover object-top" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact */}
      <section data-parallax aria-labelledby="contact" className="relative overflow-hidden px-6 pb-10 pt-28 sm:px-12 sm:pt-40" style={{ background: PRINT.ink, color: PRINT.paper }}>
        <div aria-hidden="true" className="absolute left-1/2 top-[30%] w-[90vw] max-w-[1100px] -translate-x-1/2">
          <div data-grow className="relative aspect-square">
            <Image src="/assets/print/sun-red.webp" alt="" fill sizes="90vw" />
          </div>
        </div>
        <h2 id="contact" data-reveal style={serif} className="relative text-center text-[16vw] leading-[0.85] sm:text-[11vw]">
          Let&apos;s build something.
        </h2>
        <div className="relative mt-14 flex flex-col items-center gap-6">
          <span className="inline-flex items-center gap-3 rounded-full px-8 py-5 text-xl font-medium" style={{ background: PRINT.paper, color: PRINT.ink }}>
            {PROFILE.email} <ArrowUpRight className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="text-xl text-white/75">{PROFILE.phone}</span>
        </div>
        <footer className="relative mt-40 grid gap-4 border-t border-white/20 pt-6 text-base text-white/70 sm:grid-cols-4">
          <span>Rishav Roy</span>
          <span>{PROFILE.location}</span>
          <span>{PROFILE.socials.map((s) => s.label).join(", ")}</span>
          <span className="sm:text-right">Atelier Systems</span>
        </footer>
      </section>
    </div>
  );
}
