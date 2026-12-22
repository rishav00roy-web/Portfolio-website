"use client";

import { gsap, ScrollTrigger, SplitText, useGSAP } from "./gsap";

/*
 * One motion system for both pages, so every section moves the same way.
 * Numbers follow the editorial guidance we work from: short feedback,
 * section entrances around half a second, small offsets, a soft ease-out,
 * reveal once, and nothing at all when the visitor asks for reduced motion.
 */
export const MOTION = {
  /** Section entrances (seconds). */
  enter: 0.64,
  /** Headline word reveals. */
  words: 0.8,
  /** Project panels opening. */
  panel: 0.72,
  /** Gap between items that arrive together. */
  stagger: 0.06,
  /** Gap between words of a headline. */
  wordStagger: 0.035,
  /** How far a block rises (px). Kept small on purpose. */
  rise: 16,
  /** The ease for everything that enters: close to cubic-bezier(.22,.61,.36,1). */
  ease: "power3.out",
} as const;

/**
 * Wires the page's entrances inside `scope`:
 * - `[data-reveal]` headlines rise word by word through a mask. Screen
 *   readers get the whole heading (SplitText's aria handling); the words
 *   themselves are hidden from them.
 * - `[data-rise]` blocks lift in, batched so a row arrives together.
 * - `[data-panel]` project stages open from the bottom edge through a clip
 *   mask; titles and text around them stay put and selectable.
 * All of it plays once. Under reduced motion nothing is hidden or moved.
 */
export function useEditorialMotion(scope: React.RefObject<HTMLElement | null>, dependencies: unknown[] = []) {
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const splits: SplitText[] = [];

        // Headlines: wait for the web fonts so lines wrap where they will stay.
        const words = () => {
          gsap.utils.toArray<HTMLElement>("[data-reveal]", scope.current).forEach((el) => {
            const split = SplitText.create(el, { type: "words", mask: "words", aria: "auto" });
            splits.push(split);
            // Room inside each mask for ascenders and descenders, so tight
            // display leading never clips a "g" or an apostrophe.
            gsap.set(split.masks, { paddingTop: "0.12em", marginTop: "-0.12em", paddingBottom: "0.18em", marginBottom: "-0.18em" });
            gsap.from(split.words, {
              yPercent: 110,
              duration: MOTION.words,
              ease: MOTION.ease,
              stagger: MOTION.wordStagger,
              scrollTrigger: { trigger: el, start: "top 82%", once: true },
            });
          });
          ScrollTrigger.refresh();
        };
        let cancelled = false;
        if (document.fonts?.status === "loaded") words();
        else document.fonts?.ready.then(() => !cancelled && words());

        gsap.set("[data-rise]", { y: MOTION.rise, opacity: 0 });
        ScrollTrigger.batch("[data-rise]", {
          start: "top 88%",
          once: true,
          onEnter: (els) =>
            gsap.to(els, { y: 0, opacity: 1, duration: MOTION.enter, stagger: MOTION.stagger, ease: MOTION.ease, clearProps: "transform,opacity" }),
        });

        gsap.set("[data-panel]", { clipPath: "inset(100% 0% 0% 0% round 16px)" });
        ScrollTrigger.batch("[data-panel]", {
          start: "top 85%",
          once: true,
          onEnter: (els) =>
            gsap.to(els, {
              clipPath: "inset(0% 0% 0% 0% round 16px)",
              duration: MOTION.panel,
              stagger: MOTION.stagger,
              ease: MOTION.ease,
              clearProps: "clipPath",
            }),
        });

        return () => {
          cancelled = true;
          splits.forEach((s) => s.revert());
        };
      });
      return () => mm.revert();
    },
    { scope, dependencies, revertOnUpdate: true },
  );
}

/**
 * Loops nobody can see should not run. Every `[data-loop]` element (the hero
 * scroll cue, the studio's typing dots) is paused while it is off screen;
 * see `[data-offscreen]` in globals.css.
 */
export function usePauseOffscreen() {
  useGSAP(() => {
    const els = gsap.utils.toArray<HTMLElement>("[data-loop]");
    if (!els.length || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) e.target.toggleAttribute("data-offscreen", !e.isIntersecting);
    });
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  });
}
