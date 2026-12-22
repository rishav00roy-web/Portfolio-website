"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./BlenderHome.module.css";

/*
 * Preview homepage: an ink preloader, then a hero built from a scene rendered
 * in Blender (dusk cliff above a misty river valley). The scene was rendered
 * as separate depth plates so each one can move at its own speed on scroll.
 * Desktop and phone get their own renders, framed for their shape.
 */

type Layer = { id: string; depth: number; z: number };

// depth: how far the plate travels over the whole hero scroll, in viewport heights.
const LAYERS: Layer[] = [
  { id: "sky", depth: 0, z: 1 },
  { id: "far", depth: 0.06, z: 2 },
  { id: "mid", depth: 0.14, z: 3 },
  { id: "low", depth: 0.24, z: 5 },
  { id: "cliff", depth: 0.38, z: 8 },
  { id: "fg", depth: 0.5, z: 9 },
];

const NAME = "RISHAV";
const MIN_LOADER_MS = 1400;

function plate(id: string, kind: "d" | "m") {
  return `/blender/${kind}/${id}.webp`;
}

export default function BlenderHome() {
  const [count, setCount] = useState(0);
  const [phase, setPhase] = useState<"loading" | "cracking" | "open">("loading");
  const sceneRef = useRef<HTMLDivElement>(null);
  const wipeRef = useRef<SVGCircleElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);

  // ---- preloader: count real progress of the plates, never faster than the drop + ring
  useEffect(() => {
    const portrait = window.matchMedia("(orientation: portrait)").matches;
    const urls = LAYERS.map((l) => plate(l.id, portrait ? "m" : "d"));
    let done = 0;
    let fontsReady = 0;
    Promise.resolve(document.fonts?.load("700 10vw Melodrama"))
      .catch(() => undefined)
      .then(() => (fontsReady = 1));
    urls.forEach(
      (u) =>
        new Promise<void>((res) => {
          const im = new Image();
          im.onload = im.onerror = () => {
            done++;
            res();
          };
          im.src = u;
        }),
    );
    const start = performance.now();
    let raf = 0;
    let shown = 0;
    const tick = () => {
      const t = Math.min(1, (performance.now() - start) / MIN_LOADER_MS);
      const real = (done + fontsReady) / (urls.length + 1);
      const target = Math.min(t, real) * 100;
      shown += (target - shown) * 0.12;
      if (target >= 100 && shown > 99.4) shown = 100;
      setCount(Math.round(shown));
      if (shown < 100) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    const cap = setTimeout(() => {
      done = urls.length;
      fontsReady = 1;
    }, 9000);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(cap);
    };
  }, []);

  // ---- at 100 the ring cracks, then ink bursts outward and wipes the page open
  useEffect(() => {
    if (count < 100 || phase !== "loading") return;
    const t1 = setTimeout(() => setPhase("cracking"), 120);
    return () => clearTimeout(t1);
  }, [count, phase]);

  useEffect(() => {
    if (phase !== "cracking") return;
    const c = wipeRef.current;
    if (!c) return;
    const maxR = Math.hypot(window.innerWidth, window.innerHeight) * 0.75;
    const start = performance.now() + 170;
    const dur = 850;
    let raf = 0;
    const step = () => {
      const t = Math.max(0, Math.min(1, (performance.now() - start) / dur));
      const e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      c.setAttribute("r", String(4 + e * maxR));
      if (t < 1) raf = requestAnimationFrame(step);
      else setPhase("open");
    };
    raf = requestAnimationFrame(step);
    rootRef.current?.classList.add(styles.revealing);
    return () => cancelAnimationFrame(raf);
  }, [phase]);

  // ---- scroll-driven parallax, eased so it glides on phones too
  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene) return;
    const plates = Array.from(scene.querySelectorAll<HTMLElement>("[data-depth]"));
    const name = scene.querySelector<HTMLElement>("[data-name]");
    const copy = scene.querySelector<HTMLElement>("[data-copy]");
    const dusk = scene.querySelector<HTMLElement>("[data-dusk]");
    const cue = scene.querySelector<HTMLElement>("[data-cue]");
    const mists = Array.from(scene.querySelectorAll<HTMLElement>("[data-mist]"));
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let cur = 0;
    let raf = 0;
    const loop = () => {
      const track = scene.parentElement as HTMLElement;
      const total = track.offsetHeight - window.innerHeight;
      const target = Math.max(0, Math.min(1, -track.getBoundingClientRect().top / Math.max(1, total)));
      cur += (target - cur) * (reduce ? 1 : 0.09);
      const vh = window.innerHeight;
      for (const p of plates) {
        const d = Number(p.dataset.depth);
        p.style.transform = `translate3d(0, ${(-d * cur * vh).toFixed(1)}px, 0)`;
      }
      if (name) {
        name.style.transform = `translate3d(0, ${(-0.3 * cur * vh).toFixed(1)}px, 0)`;
        name.style.letterSpacing = `${(0.02 + cur * 0.05).toFixed(3)}em`;
      }
      if (copy) {
        copy.style.opacity = String(Math.max(0, 1 - cur * 3.2));
        copy.style.transform = `translate3d(0, ${(-0.4 * cur * vh).toFixed(1)}px, 0)`;
      }
      mists.forEach((m, i) => {
        m.style.transform = `translate3d(0, ${(-(0.16 + i * 0.1) * cur * vh).toFixed(1)}px, 0)`;
        m.style.opacity = String(0.55 + cur * 0.45);
      });
      if (cue) cue.style.opacity = String(Math.max(0, 1 - cur * 5));
      if (dusk) dusk.style.opacity = String(Math.max(0, (cur - 0.45) / 0.55));
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  const ringLen = 2 * Math.PI * 46;

  return (
    <div ref={rootRef} className={styles.root} data-phase={phase}>
      {/* ---------------- preloader ---------------- */}
      {phase !== "open" && (
        <div className={styles.loader} aria-hidden="true">
          <svg className={styles.loaderSvg} viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet">
            <defs>
              <filter id="inkEdge" x="-20%" y="-20%" width="140%" height="140%">
                <feTurbulence type="fractalNoise" baseFrequency="0.09" numOctaves="2" seed="4" />
                <feDisplacementMap in="SourceGraphic" scale="3" />
              </filter>
            </defs>
            <circle className={styles.drop} cx="50" cy="50" r="2.2" />
            <circle
              className={styles.ring}
              cx="50"
              cy="50"
              r="46"
              style={{ strokeDasharray: ringLen, strokeDashoffset: ringLen * (1 - count / 100) }}
            />
            {phase === "cracking" && <circle className={styles.burst} cx="50" cy="50" r="10" />}
            {phase === "cracking" &&
              [0, 1, 2, 3, 4, 5].map((i) => (
                <circle
                  key={i}
                  className={styles.shard}
                  cx="50"
                  cy="50"
                  r="46"
                  style={
                    {
                      strokeDasharray: `${ringLen / 6 - 2} ${ringLen}`,
                      strokeDashoffset: -(ringLen / 6) * i,
                      "--a": `${i * 60 + 30}deg`,
                    } as React.CSSProperties
                  }
                />
              ))}
          </svg>
          <div className={styles.counter}>
            <span>{String(count).padStart(3, "0")}</span>
          </div>
          {/* ink wipe: a ragged-edged hole that opens from the centre */}
          <svg className={styles.wipe} width="100%" height="100%">
            <defs>
              <filter id="inkWipe" x="-50%" y="-50%" width="200%" height="200%">
                <feTurbulence type="fractalNoise" baseFrequency="0.012" numOctaves="3" seed="9" />
                <feDisplacementMap in="SourceGraphic" scale="120" />
              </filter>
              <mask id="inkHole">
                <rect width="100%" height="100%" fill="#fff" />
                <circle ref={wipeRef} cx="50%" cy="50%" r="0" fill="#000" filter="url(#inkWipe)" />
              </mask>
            </defs>
            <rect width="100%" height="100%" fill="#08090B" mask="url(#inkHole)" />
          </svg>
        </div>
      )}

      {/* ---------------- hero ---------------- */}
      <section className={styles.track} aria-label="Rishav Roy">
        <div ref={sceneRef} className={styles.scene}>
          {LAYERS.map((l) => (
            <div key={l.id} className={styles.plate} data-depth={l.depth} style={{ zIndex: l.z }}>
              <picture>
                <source media="(orientation: portrait)" srcSet={plate(l.id, "m")} width={1200} height={3201} />
                <img src={plate(l.id, "d")} width={2400} height={2250} alt="" draggable={false} decoding="async" fetchPriority="high" />
              </picture>
            </div>
          ))}

          <div className={`${styles.mist} ${styles.mistA}`} data-mist style={{ zIndex: 4 }} />
          <div className={`${styles.mist} ${styles.mistB}`} data-mist style={{ zIndex: 6 }} />

          <h1 className={styles.name} data-name style={{ zIndex: 7 }}>
            {NAME.split("").map((ch, i) => (
              <span key={i} style={{ "--i": i } as React.CSSProperties}>
                {ch}
              </span>
            ))}
            <span className={styles.srOnly}> Roy</span>
          </h1>

          <div className={styles.copy} data-copy style={{ zIndex: 10 }}>
            <p className={styles.tagline}>I build websites people remember.</p>
            <p className={styles.meta}>Web developer · Jorhat, Assam</p>
          </div>

          <div className={styles.scrollCue} data-cue style={{ zIndex: 10 }}>
            <span>Scroll</span>
            <i />
          </div>

          <div className={styles.dusk} data-dusk style={{ zIndex: 11 }} />
        </div>
      </section>

      {/* ---------------- next chapter (teaser) ---------------- */}
      <section className={styles.next}>
        <p className={styles.chapter}>Chapter two</p>
        <h2>Started with nothing.</h2>
      </section>
    </div>
  );
}
