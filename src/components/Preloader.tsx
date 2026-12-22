"use client";

import { useEffect, useRef, useState } from "react";
import { useLenis } from "lenis/react";
import { CustomEase } from "gsap/CustomEase";
import { gsap, useGSAP } from "@/lib/gsap";

/*
 * The homepage preloader, adapted from the Annnimate "gooey preloader"
 * (starter pack, free to use, no attribution needed).
 *
 * Why it exists: on a slow first visit the server-rendered hero painted in
 * its finished state with fallback fonts, then the hero fonts swapped in and
 * the intro snapped the letters away and replayed them. This screen covers
 * that window: it waits for hydration, the hero fonts and the two hero plates,
 * then opens a circle onto the page and tells the hero to start its intro.
 *
 * A few amber blobs swirl in and melt into one disc while a counter rolls to
 * 100; an "R" fades in on the disc; then the hole grows until the hero fills
 * the screen. Runs once per full page load, never on client-side navigation.
 */

if (typeof window !== "undefined") {
  gsap.registerPlugin(CustomEase);
  if (!CustomEase.get("gpOut")) CustomEase.create("gpOut", "M0,0 C0.3,0.9 0.1,1 1,1");
  if (!CustomEase.get("gpInOut")) CustomEase.create("gpInOut", "M0,0 C0.7,0 0.16,1 1,1");
}

/** Fired on window when the hole starts opening; the hero intro listens for it. */
export const PRELOADER_REVEAL = "preloader:reveal";

/** Set on <html> once the reveal has started, for anything mounted later. */
export const PRELOADER_FLAG = "preloaderRevealed";

const SVG_NS = "http://www.w3.org/2000/svg";

// Per blob: size and resting distance as shares of the disc, and an angle nudge so the ring is not even.
const SIZE = [0.34, 0.26, 0.4, 0.22, 0.3, 0.28, 0.36, 0.24];
const DIST = [2.1, 1.7, 2.4, 1.9, 2.25, 1.8, 2.0, 2.3];
const JITTER = [0.2, -0.15, 0.1, -0.25, 0.05, 0.18, -0.1, 0.22];
const SWIRL = 1.1;
// The counter moves in four steps (25, 50, 75, 100). Each one is due at this share of the minimum time and
// also waits until that share of the hero's fonts and images is ready.
const STEPS = 4;
const STEP_AT = [0.12, 0.4, 0.68, 0.96];
const STEP_DUR = 0.55;
const STEP_HOLD = 0.1;
const FINISH_AT = 0.985;
const FLOW_EASE = 6;
const LOWER = 0.45;
const MARK_SHARE = 0.48;
const MARK_FROM = 0.8;
const MARK_REVEAL = 0.95;
const RING_GAP = 32;
/** Never hold the page longer than this, whatever is still loading. */
const MAX_WAIT_S = 7;

// Only the first mount of a full page load plays; client navigations back to "/" skip it.
let played = false;

type Props = {
  /** Shortest time the loader runs, in seconds. */
  minDuration?: number;
  /** How far the goo reaches. */
  goo?: number;
  /** How many blobs swirl in. */
  blobs?: number;
  /** How long the hole takes to open onto the page, in seconds. */
  revealDuration?: number;
  /** Images the loader waits for. */
  waitFor?: string;
};

export default function Preloader({
  minDuration = 1.6,
  goo: gooStrength = 14,
  blobs: blobCount = 5,
  revealDuration = 1.1,
  waitFor = "#hero img",
}: Props) {
  const [show, setShow] = useState(() => !played);
  const [opening, setOpening] = useState(false);
  const lenis = useLenis();

  // Lenis appears after this mounts, so hold it here rather than in the GSAP setup.
  useEffect(() => {
    if (!lenis) return;
    if (show && !opening) lenis.stop();
    else lenis.start();
  }, [lenis, show, opening]);

  const rootRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const groupRef = useRef<SVGGElement>(null);
  const blurRef = useRef<SVGFEGaussianBlurElement>(null);
  const markRef = useRef<HTMLSpanElement>(null);
  const countRef = useRef<HTMLParagraphElement>(null);

  useGSAP(
    (_ctx, contextSafe) => {
      const loader = rootRef.current;
      const svg = svgRef.current;
      const group = groupRef.current;
      const blur = blurRef.current;
      const mark = markRef.current;
      const count = countRef.current;
      if (played || !loader || !svg || !group || !blur || !mark || !count || !contextSafe) return;
      played = true;

      const root = document.documentElement;
      root.style.overflow = "hidden";

      const prog = { v: 0 };
      const flow = { v: 0, t: 0 };
      const gooState = { blur: 0 };
      const hole = { r: 0 };
      let w = 1;
      let h = 1;
      let disc = 120;
      let mass: SVGCircleElement;
      let blobs: { el: SVGCircleElement; angle: number; spin: number; size: number; dist: number }[] = [];
      let digits: HTMLSpanElement[] = [];
      let countFrom = 0;
      let countTo = 0;
      let ringScale = 1;
      let landedAt = 0;
      let target = 0;
      let running = true;
      let follow: gsap.core.Tween | null = null;
      let exitTl: gsap.core.Timeline | null = null;
      let fontsReady = false;
      let resizeTimer: number | undefined;
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const startedAt = performance.now();

      if (document.fonts) {
        // The hero's own faces, not every face on the site.
        Promise.all([
          document.fonts.load('1em "Melodrama"'),
          document.fonts.load('1em "Bespoke Stencil"'),
          document.fonts.load('1em "Supreme"'),
        ])
          .catch(() => undefined)
          .then(() => document.fonts.ready)
          .then(() => {
            fontsReady = true;
            if (running) measureCount();
          });
      } else {
        fontsReady = true;
      }

      const smoothstep = (a: number, b: number, x: number) => {
        const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
        return t * t * (3 - 2 * t);
      };

      function assetProgress() {
        if ((performance.now() - startedAt) / 1000 > MAX_WAIT_S) return 1;
        const imgs = Array.from(document.querySelectorAll<HTMLImageElement>(waitFor));
        const done = imgs.filter((img) => img.complete).length + (fontsReady ? 1 : 0);
        return done / (imgs.length + 1);
      }

      function make(attrs: Record<string, number>) {
        const el = document.createElementNS(SVG_NS, "circle");
        Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, String(v)));
        group!.appendChild(el);
        return el;
      }

      function measure() {
        w = Math.max(1, loader!.clientWidth);
        h = Math.max(1, loader!.clientHeight);
        disc = Math.min(210, Math.max(120, w * 0.12));
        svg!.setAttribute("viewBox", `0 0 ${w} ${h}`);
        loader!.style.setProperty("--gp-mark", `${Math.round(disc * MARK_SHARE)}px`);
      }

      function buildBlobs() {
        group!.textContent = "";
        mass = make({ cx: w / 2, cy: h / 2, r: 0 });
        blobs = Array.from({ length: blobCount }, (_, i) => ({
          el: make({ cx: w / 2, cy: h / 2, r: 0 }),
          angle: (i / blobCount) * Math.PI * 2 + JITTER[i] - Math.PI / 2,
          spin: i % 2 ? -1 : 1,
          size: SIZE[i],
          dist: DIST[i],
        }));
      }

      function buildCounter() {
        count!.textContent = "";
        digits = [["", "1"], "01234567890".split(""), "01234567890".split("")].map((cells) => {
          const col = document.createElement("span");
          col.className = "gp_digit";
          const strip = document.createElement("span");
          strip.className = "gp_strip";
          cells.forEach((c) => {
            const cell = document.createElement("span");
            cell.className = "gp_cell";
            cell.textContent = c;
            strip.appendChild(cell);
          });
          col.appendChild(strip);
          count!.appendChild(col);
          return strip;
        });
      }

      // The counter travels from the left margin (hundreds column parked off it) to flush with the right one.
      function measureCount() {
        if (!digits.length) return;
        const width = count!.offsetWidth;
        const margin = parseFloat(getComputedStyle(count!).left) || 0;
        countFrom = -width / 3;
        countTo = w - margin * 2 - width;
        // Pull the blob ring in where it would reach into the counter's lane.
        const lane = margin + count!.offsetHeight + RING_GAP;
        ringScale = Math.min(1, Math.max(0.4, (h / 2 - lane) / (Math.max(...DIST) * disc * LOWER + disc / 4)));
      }

      function counterEnd() {
        return Math.max(minDuration * STEP_AT[STEPS - 1], minDuration * STEP_AT[0] + (STEPS - 1) * (STEP_DUR + STEP_HOLD)) + STEP_DUR;
      }

      const digitsOf = (n: number) => (n >= 100 ? [1, 10, 10] : [0, Math.floor(n / 10), n % 10]);

      function paintCounter(v: number) {
        const n = v * 100;
        const k = Math.min(STEPS - 1, Math.floor(n / 25));
        const t = Math.min(1, Math.max(0, (n - k * 25) / 25));
        const a = digitsOf(k * 25);
        const b = digitsOf((k + 1) * 25);
        if (b[2] < a[2]) b[2] += 10;
        digits.forEach((strip, i) => {
          strip.style.transform = `translateY(${(-(a[i] + (b[i] - a[i]) * t)).toFixed(3)}em)`;
        });
        count!.style.transform = `translateX(${(countFrom + (countTo - countFrom) * v).toFixed(2)}px)`;
      }

      function paint() {
        const v = flow.v;
        const s = reduced ? 1 : smoothstep(0, 0.8, v);
        const cx = w / 2;
        const cy = h / 2;
        const radius = disc / 2;
        mass.setAttribute("r", (radius * (reduced ? 1 : 0.45 + 0.55 * v)).toFixed(2));
        blobs.forEach((b) => {
          const a = b.angle + b.spin * v * SWIRL;
          const d = b.dist * disc * ringScale * (1 - s);
          b.el.setAttribute("cx", (cx + Math.cos(a) * d).toFixed(2));
          b.el.setAttribute("cy", (cy + Math.sin(a) * d * (Math.sin(a) > 0 ? LOWER : 1)).toFixed(2));
          b.el.setAttribute("r", (b.size * radius).toFixed(2));
        });
        gooState.blur = reduced ? 0 : gooStrength * smoothstep(0.25, 0.7, v);
        applyBlur();
        gsap.set(mark, { autoAlpha: reduced ? 1 : smoothstep(MARK_FROM, 1, v) });
        paintCounter(prog.v);
        loader!.setAttribute("aria-valuenow", String(Math.round(prog.v * 100)));
      }

      const applyBlur = () => blur!.setAttribute("stdDeviation", gooState.blur.toFixed(2));
      const applyHole = () => loader!.style.setProperty("--gp-r", `${hole.r.toFixed(2)}px`);

      function release() {
        root.style.removeProperty("overflow");
        setOpening(true);
        root.dataset[PRELOADER_FLAG] = "1";
        window.dispatchEvent(new Event(PRELOADER_REVEAL));
      }

      function done() {
        loader!.setAttribute("aria-valuenow", "100");
        setShow(false);
      }

      // One move: the goo settles, the counter rolls away, the R fades, and a hole opens from the disc's middle.
      function finish() {
        running = false;
        release();
        if (reduced) {
          gsap.to(loader, { autoAlpha: 0, duration: 0.3, ease: "none", onComplete: done });
          return;
        }
        const full = Math.hypot(w, h) / 2 + 2;
        exitTl = gsap
          .timeline({ onComplete: done })
          .to(gooState, { blur: 0, duration: 0.5, ease: "gpOut", onUpdate: applyBlur }, 0)
          .to(digits, { yPercent: "-=110", duration: 0.6, ease: "gpInOut" }, 0)
          .to(mark, { autoAlpha: 0, duration: 0.35, ease: "gpOut" }, 0.1)
          .fromTo(hole, { r: 0 }, { r: full, duration: revealDuration, ease: "gpInOut", onUpdate: applyHole }, 0);
      }

      const tick = contextSafe(() => {
        if (!running) return;
        const now = performance.now();
        const dt = flow.t ? Math.min(0.05, (now - flow.t) / 1000) : 0;
        flow.t = now;
        const assets = assetProgress();
        const raw = Math.min(1, (now - startedAt) / 1000 / (counterEnd() - 1 / FLOW_EASE), assets);
        flow.v = reduced ? raw : flow.v + (raw - flow.v) * (1 - Math.exp(-dt * FLOW_EASE));
        const frac = (now - startedAt) / 1000 / minDuration;
        const due = STEP_AT.filter((at) => frac >= at).length;
        const want = Math.min(due, Math.floor(assets * STEPS + 1e-6)) / STEPS;
        const settled = !follow || !follow.isActive();
        if (want > target + 0.001 && settled && now - landedAt >= STEP_HOLD * 1000) {
          target = Math.min(want, target + 1 / STEPS);
          follow = gsap.to(prog, {
            v: target,
            duration: reduced ? 0 : STEP_DUR,
            ease: "gpInOut",
            onComplete: () => {
              landedAt = performance.now();
            },
          });
        }
        paint();
        if (target >= 1 && prog.v >= FINISH_AT && (reduced || smoothstep(MARK_FROM, 1, flow.v) >= MARK_REVEAL)) finish();
      });

      const onResize = () => {
        window.clearTimeout(resizeTimer);
        resizeTimer = window.setTimeout(() => {
          measure();
          measureCount();
          if (running) {
            buildBlobs();
            paint();
          }
        }, 150);
      };

      measure();
      buildBlobs();
      buildCounter();
      measureCount();
      paint();
      gsap.ticker.add(tick);
      window.addEventListener("resize", onResize);

      return () => {
        running = false;
        gsap.ticker.remove(tick);
        follow?.kill();
        exitTl?.kill();
        window.clearTimeout(resizeTimer);
        window.removeEventListener("resize", onResize);
        // If this unmounts mid-load, never leave the page locked or the hero waiting.
        if (!root.dataset[PRELOADER_FLAG]) {
          release();
          setShow(false);
        }
      };
    },
    { dependencies: [] },
  );

  if (!show) return null;

  return (
    <div
      ref={rootRef}
      data-preloader
      className="gp_loader"
      // Inline so the cover is there on the very first paint, before the stylesheet arrives.
      style={{ position: "fixed", inset: 0, zIndex: 200, backgroundColor: "#0d0b09" }}
      role="progressbar"
      aria-label="Loading the page"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={0}
    >
      <svg ref={svgRef} className="gp_goo" aria-hidden="true" focusable="false">
        <defs>
          <filter id="gp-blobs" x="-50%" y="-50%" width="200%" height="200%" colorInterpolationFilters="sRGB">
            <feGaussianBlur ref={blurRef} in="SourceGraphic" stdDeviation="0" />
            <feColorMatrix mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 20 -9" />
          </filter>
        </defs>
        <g ref={groupRef} className="gp_blobs" filter="url(#gp-blobs)" />
      </svg>
      <span ref={markRef} className="gp_mark font-hero-name" aria-hidden="true">
        R
      </span>
      <p ref={countRef} className="gp_count" aria-hidden="true" />
    </div>
  );
}
