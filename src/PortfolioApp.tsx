"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "framer-motion";
import { ReactLenis, type LenisRef } from "lenis/react";
import { gsap, ScrollTrigger } from "./lib/gsap";
import { usePauseOffscreen } from "./lib/motion";
import Hero from "./components/Hero";
import Preloader from "./components/Preloader";
import StudioLink from "./components/portfolio/StudioLink";
import { PaperContact } from "./components/portfolio/Paper";
import Journal from "./components/portfolio/Journal";
import KineticGrid from "./components/KineticGrid";
import SiteNav from "./components/SiteNav";
import MotionScope from "./components/MotionScope";

/**
 * The portfolio (homepage): the sunset hero, then midnight, ivory and lime.
 * The studio band leads to /atelier; the journal tells the story, the trail
 * of experience and what Rishav carries; then the contact.
 */
export default function PortfolioApp() {
  const prefersReduced = useReducedMotion();
  const lenisRef = useRef<LenisRef>(null);
  usePauseOffscreen();

  // GSAP's ticker drives Lenis, and Lenis scrolls drive ScrollTrigger.
  useEffect(() => {
    if (prefersReduced) return;
    const update = (time: number) => lenisRef.current?.lenis?.raf(time * 1000);
    gsap.ticker.add(update);
    gsap.ticker.lagSmoothing(0);
    const lenis = lenisRef.current?.lenis;
    lenis?.on("scroll", ScrollTrigger.update);
    return () => {
      gsap.ticker.remove(update);
      lenis?.off("scroll", ScrollTrigger.update);
    };
  }, [prefersReduced]);

  const content = (
    <>
      <SiteNav />
      <main id="main" className="palette-ivory relative min-h-dvh text-white">
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-accent focus:px-5 focus:py-3 focus:text-background">
          Skip to content
        </a>
        <Preloader />
        <Hero />
        {/* The cursor-reactive mesh shows through behind the content */}
        <KineticGrid color="#CDF22B" baseOpacity={0.03} boost={0.22} className="mesh-quiet-left" />
        <div className="night afterglow relative z-20 bg-transparent text-ink">
          <MotionScope>
            <StudioLink />
          </MotionScope>
          <Journal />
        </div>
        <PaperContact />
      </main>
    </>
  );

  if (prefersReduced) return content;

  return (
    <ReactLenis root ref={lenisRef} options={{ autoRaf: false, lerp: 0.1, smoothWheel: true, touchMultiplier: 0 }}>
      {content}
    </ReactLenis>
  );
}
