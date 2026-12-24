"use client";

/* Adapted from 21st.dev "Hover Image Reveal - Editorial List With Cursor Preview"
   (systra-tools/hover-image-reveal): rows roll up on hover while a screenshot
   follows the pointer and slides in from above or below. */

import { useRef, useState } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring } from "framer-motion";
import { Link } from "@astryxdesign/core/Link";
import type { StudioSite } from "@/lib/studio";
import s from "./home.module.css";

const spring = { stiffness: 120, damping: 24, mass: 0.6 } as const;
const roll = { type: "spring", stiffness: 400, damping: 40, mass: 1 } as const;

export default function WorkReveal({ sites, shot }: { sites: StudioSite[]; shot: (site: StudioSite) => string }) {
  const reduce = useReducedMotion();
  const box = useRef<HTMLUListElement>(null);
  const [active, setActive] = useState<number | null>(null);
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const x = useSpring(rawX, spring);
  const y = useSpring(rawY, spring);

  const onMove = (e: React.MouseEvent) => {
    const r = box.current?.getBoundingClientRect();
    if (!r) return;
    rawX.set(e.clientX - r.left);
    rawY.set(e.clientY - r.top);
  };

  return (
    <div className={s.revealWrap}>
      {!reduce && (
        <motion.div
          aria-hidden
          className={s.cursorShot}
          style={{ x, y }}
          animate={{ opacity: active === null ? 0 : 1, scale: active === null ? 0.92 : 1 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        >
          {sites.map((site, i) => (
            <motion.div
              key={site.key}
              initial={false}
              animate={{ y: active === null ? "100%" : i < active ? "-100%" : i > active ? "100%" : "0%" }}
              transition={roll}
              className={s.cursorLayer}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={shot(site)} alt="" loading="lazy" draggable={false} />
            </motion.div>
          ))}
        </motion.div>
      )}

      <ul ref={box} className={s.revealList} onMouseMove={onMove} onMouseLeave={() => setActive(null)}>
        {sites.map((site, i) => (
          <li key={site.key} onMouseEnter={() => setActive(i)} className={active !== null && active !== i ? s.dim : undefined}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className={s.thumb} src={shot(site)} alt="" loading="lazy" />
            <span className={s.rollBox}>
              <motion.span className={s.roll} animate={{ y: active === i && !reduce ? "-100%" : "0%" }} transition={roll}>
                <span className={s.revealName}>{site.title}</span>
                <span className={s.revealName} aria-hidden>{site.title}</span>
              </motion.span>
            </span>
            <span className={s.revealKind}>{site.kind}</span>
            <Link href={site.href} isExternalLink isStandalone size="sm">Visit site</Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
