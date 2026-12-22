"use client";

import Image from "next/image";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { useEditorialMotion } from "@/lib/motion";

/*
 * Motion kit for the makeover preview: sharp photos and screenshots, no
 * print effects. Everything scrubs with the scroll and stops at rest.
 * - [data-speed]: parallax, moves by speed x 100px across its pass.
 * - [data-zoom]: a frame's picture settles from 115% to 100% as it passes.
 * Plus the shared entrances (headings, blocks, clip reveals) from
 * lib/motion.ts. Reduced motion: finished state, nothing scrubs.
 */
export const C = {
  ink: "#121110",
  paper: "#f3efe7",
  amber: "#e8913a",
  blue: "#2840a0",
} as const;

export const sans = { fontFamily: "'Supreme', sans-serif" } as const;
export const serif = { fontFamily: "'Melodrama', Georgia, serif" } as const;

export function usePageMotion(scope: React.RefObject<HTMLElement | null>) {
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
        gsap.utils.toArray<HTMLElement>("[data-zoom]").forEach((el) => {
          gsap.fromTo(el, { scale: 1.15 }, { scale: 1, ease: "none", scrollTrigger: { trigger: el.parentElement, start: "top bottom", end: "bottom top", scrub: true } });
        });
        ScrollTrigger.refresh();
      });
      return () => mm.revert();
    },
    { scope },
  );
}

/** A sharp picture in a frame that opens on arrival and settles as it scrolls. */
export function Shot({ src, alt, sizes, className = "", ratio = "aspect-[16/10]" }: { src: string; alt: string; sizes: string; className?: string; ratio?: string }) {
  return (
    <div data-panel className={`relative overflow-hidden ${ratio} ${className}`}>
      <div data-zoom className="absolute inset-0 origin-top">
        <Image src={src} alt={alt} fill sizes={sizes} quality={90} className="object-cover object-top" />
      </div>
    </div>
  );
}
