"use client";

import { useRef } from "react";
import Image from "next/image";
import { gsap, useGSAP } from "@/lib/gsap";
import { C, sans, serif } from "./kit";

/*
 * The 3D hall: a gallery corridor you walk down as you scroll. Projects
 * hang on the left and right walls; the camera moves forward (one CSS 3D
 * transform on the whole room, nothing else animates per frame except a
 * light fall-off on the frames). The section pins while you walk it.
 * Reduced motion, or no 3D: the same projects as a plain grid.
 */

export type HallItem = { title: string; kind: string; img: string };

const GAP = 900; // depth between frames, px
const START = 700; // first frame's distance from the camera

export default function Hall({ items, title, end }: { items: HallItem[]; title: string; end: string }) {
  const root = useRef<HTMLDivElement>(null);
  const depth = START + GAP * (Math.ceil(items.length / 2) + 1);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const frames = gsap.utils.toArray<HTMLElement>("[data-frame]", root.current);
        gsap.to("[data-room]", {
          z: depth - 400,
          ease: "none",
          scrollTrigger: {
            trigger: "[data-hall]",
            start: "top top",
            end: "bottom bottom",
            scrub: 0.6,
            onUpdate: (self) => {
              // Light falls off with distance: near frames bright, far ones dim.
              const cam = self.progress * (depth - 400);
              frames.forEach((f) => {
                const d = Number(f.dataset.z) - cam;
                f.style.opacity = String(gsap.utils.clamp(0, 1, d < 0 ? 1 + d / 400 : 1.15 - d / 3200));
              });
            },
          },
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <div ref={root} style={sans}>
      {/* The corridor (motion) */}
      <section data-hall aria-label={title} className="relative hidden motion-safe:block" style={{ height: `${items.length * 60 + 160}vh`, background: C.ink, color: C.paper }}>
        <div className="sticky top-0 h-dvh overflow-hidden" style={{ perspective: "1000px", perspectiveOrigin: "50% 45%" }}>
          <p className="absolute left-6 top-24 z-10 text-lg text-white/60 sm:left-12">{title}</p>
          <div data-room className="absolute inset-0" style={{ transformStyle: "preserve-3d" }}>
            {/* Floor and ceiling: long planes with a soft line every frame */}
            {[1, -1].map((s) => (
              <div
                key={s}
                aria-hidden="true"
                className="absolute left-1/2 top-1/2"
                style={{
                  width: "120vw",
                  height: `${depth + 2000}px`,
                  transform: `translate3d(-50%, -50%, ${-(depth + 2000) / 2 + 600}px) translateY(${s * 46}vh) rotateX(90deg)`,
                  background: `repeating-linear-gradient(to bottom, rgba(243,239,231,${s > 0 ? 0.07 : 0.04}) 0 2px, transparent 2px ${GAP}px), linear-gradient(to bottom, #0b0a09, ${s > 0 ? "#1d1a17" : "#141210"})`,
                }}
              />
            ))}
            {items.map((it, i) => {
              const left = i % 2 === 0;
              const z = START + GAP * Math.floor(i / 2) + (left ? 0 : GAP / 2);
              return (
                <figure
                  key={it.title}
                  data-frame
                  data-z={z}
                  className="absolute left-1/2 top-1/2 w-[62vh] max-w-[80vw]"
                  style={{ transform: `translate3d(-50%, -50%, ${-z}px) translateX(${left ? -46 : 46}vw) rotateY(${left ? 70 : -70}deg)` }}
                >
                  <div className="relative aspect-[16/10] overflow-hidden border-[6px] border-[#2a2622] shadow-[0_30px_80px_rgba(0,0,0,0.6)]">
                    <Image src={it.img} alt={`${it.title}, home page`} fill sizes="62vh" quality={85} className="object-cover object-top" />
                  </div>
                  <figcaption className="mt-4 flex items-baseline justify-between gap-4">
                    <span className="text-2xl font-medium">{it.title}</span>
                    <span className="text-base text-white/55">{it.kind}</span>
                  </figcaption>
                </figure>
              );
            })}
            {/* The end wall */}
            <div className="absolute left-1/2 top-1/2 w-[80vw] text-center" style={{ transform: `translate3d(-50%, -50%, ${-(depth + 200)}px)` }}>
              <p style={{ ...serif, color: C.amber }} className="text-[10vw] leading-[0.9]">{end}</p>
            </div>
          </div>
          {/* Vignette, so the walls fade into the dark at the edges */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ background: "radial-gradient(ellipse at 50% 45%, transparent 35%, rgba(0,0,0,0.75) 100%)" }} />
        </div>
      </section>

      {/* Reduced motion: the same work, flat */}
      <section aria-label={title} className="hidden px-6 py-20 motion-reduce:block sm:px-12" style={{ background: C.ink, color: C.paper }}>
        <p className="text-lg text-white/60">{title}</p>
        <ul className="mt-8 grid gap-8 sm:grid-cols-2">
          {items.map((it) => (
            <li key={it.title}>
              <div className="relative aspect-[16/10] overflow-hidden">
                <Image src={it.img} alt={`${it.title}, home page`} fill sizes="50vw" className="object-cover object-top" />
              </div>
              <p className="mt-3 text-xl">{it.title}</p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
