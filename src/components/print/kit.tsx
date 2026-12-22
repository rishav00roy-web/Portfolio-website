"use client";

import Image from "next/image";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { useEditorialMotion } from "@/lib/motion";

/*
 * The print kit behind the makeover preview: halftone images made from the
 * site's own pictures (public/assets/print, dots drawn offline so nothing
 * costs anything at runtime) and the scroll motion that ties them together.
 * - [data-speed]: parallax. Moves against the scroll by speed x 100px.
 * - [data-resolve]: a halftone print on top of the real screenshot fades
 *   away as the frame scrolls up, so the work "develops" into colour.
 * - [data-grow]: grows from small to full size across its pass.
 * Plus the shared entrances from lib/motion.ts. Reduced motion: everything
 * shows in its finished state and nothing scrubs.
 */
export const PRINT = {
  ink: "#141210",
  paper: "#f2ebdd",
  red: "#e2401f",
  blue: "#2840a0",
} as const;

export function usePrintMotion(scope: React.RefObject<HTMLElement | null>) {
  useEditorialMotion(scope);
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.utils.toArray<HTMLElement>("[data-speed]").forEach((el) => {
          const speed = Number(el.dataset.speed) || 0;
          gsap.fromTo(
            el,
            { y: speed * 100 },
            {
              y: -speed * 100,
              ease: "none",
              scrollTrigger: { trigger: el.closest("[data-parallax]") ?? el, start: "top bottom", end: "bottom top", scrub: true },
            },
          );
        });
        gsap.utils.toArray<HTMLElement>("[data-resolve]").forEach((el) => {
          gsap.fromTo(
            el.querySelector("[data-ht]"),
            { opacity: 1 },
            { opacity: 0, ease: "none", scrollTrigger: { trigger: el, start: "top 80%", end: "top 30%", scrub: true } },
          );
          gsap.fromTo(
            el.querySelector("[data-shot]"),
            { scale: 1.12 },
            { scale: 1, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true } },
          );
        });
        gsap.utils.toArray<HTMLElement>("[data-grow]").forEach((el) => {
          gsap.fromTo(el, { scale: 0.35 }, { scale: 1, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "center center", scrub: true } });
        });
        ScrollTrigger.refresh();
      });
      return () => mm.revert();
    },
    { scope },
  );
}

/** A band of dots that grow from nothing to solid: the seam between two colours. */
export function Band({ tone, flip, className = "" }: { tone: "ink" | "paper" | "red" | "blue"; flip?: boolean; className?: string }) {
  return (
    <div aria-hidden="true" className={`pointer-events-none relative h-24 w-full overflow-hidden sm:h-36 ${flip ? "rotate-180" : ""} ${className}`}>
      <Image src={`/assets/print/band-${tone}.webp`} alt="" fill sizes="100vw" className="object-cover object-bottom" />
    </div>
  );
}

/** A real screenshot under its own halftone print, which fades as you scroll to it. */
export function Resolve({ shot, print, alt, sizes, className = "" }: { shot: string; print: string; alt: string; sizes: string; className?: string }) {
  return (
    <div data-resolve className={`relative aspect-[16/10] overflow-hidden ${className}`}>
      {/* Both layers scale together, so the print always sits exactly on the screenshot. */}
      <div data-shot className="absolute inset-0 origin-top">
        <Image src={shot} alt={alt} fill sizes={sizes} quality={90} className="object-cover object-top" />
        <div data-ht className="absolute inset-0 opacity-0 motion-safe:opacity-100">
          <Image src={print} alt="" fill sizes={sizes} quality={90} className="object-cover object-top" />
        </div>
      </div>
    </div>
  );
}
