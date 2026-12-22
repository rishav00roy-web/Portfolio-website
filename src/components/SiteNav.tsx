"use client";

import { useEffect, useRef, useState } from "react";
import { useLenis } from "lenis/react";
import { PROFILE } from "@/lib/profile";
import { PRELOADER_FLAG, PRELOADER_REVEAL } from "./Preloader";

/*
 * The homepage's top bar and menu. The pattern comes from a study of a
 * furniture-brand site Rishav liked: a quiet bar that steps out of the way
 * while you read (hides on scroll down, returns on scroll up), and a menu
 * that drops from the top as a dark panel with a few grey column heads.
 * Here it wears the portfolio's own palette and type, in sentence case.
 *
 * The bar waits for the preloader to open, so it never sits on the cover.
 */

type Item = { label: string; href: string; external?: boolean };
type Column = { title: string; items: Item[] };

const COLUMNS: Column[] = [
  {
    title: "About",
    items: [
      { label: "My story", href: "#about" },
      { label: "Experience", href: "#j-trail" },
      { label: "What I carry", href: "#j-pack" },
      { label: "Certificates", href: "#certificates" },
    ],
  },
  {
    title: "Work",
    items: [
      { label: "Atelier Systems", href: "/atelier" },
      { label: "Case studies", href: "/projects" },
      { label: "Résumé (PDF)", href: PROFILE.resume, external: true },
    ],
  },
  {
    title: "Contact",
    items: [
      { label: "Send a message", href: "#contact" },
      { label: "Email me", href: `mailto:${PROFILE.email}` },
      { label: "Call me", href: PROFILE.phoneHref },
    ],
  },
  {
    title: "Elsewhere",
    items: PROFILE.socials.map((s) => ({ label: s.label, href: s.url, external: true })),
  },
];

/** How far the page must move in one direction before the bar reacts, in px. */
const SCROLL_SLACK = 6;

export default function SiteNav() {
  const lenis = useLenis();
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [solid, setSolid] = useState(false);
  // Hidden until the preloader opens; shown at once when there is no cover.
  const [waiting, setWaiting] = useState(true);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const covered = document.querySelector("[data-preloader]") && !document.documentElement.dataset[PRELOADER_FLAG];
    if (!covered) {
      const frame = requestAnimationFrame(() => setWaiting(false));
      return () => cancelAnimationFrame(frame);
    }
    let timer = 0;
    const show = () => (timer = window.setTimeout(() => setWaiting(false), 700));
    window.addEventListener(PRELOADER_REVEAL, show, { once: true });
    return () => {
      window.removeEventListener(PRELOADER_REVEAL, show);
      window.clearTimeout(timer);
    };
  }, []);

  // Hide on the way down, return on the way up; a solid backing once past the hero's first screen.
  useEffect(() => {
    let last = window.scrollY;
    let frame = 0;
    const read = () => {
      frame = 0;
      const y = window.scrollY;
      setSolid(y > window.innerHeight * 0.6);
      if (Math.abs(y - last) < SCROLL_SLACK) return;
      setHidden(y > last && y > 120);
      last = y;
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(read);
    };
    read();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  // While the menu is open the page behind it is frozen and out of the tab order.
  useEffect(() => {
    const main = document.getElementById("main");
    if (!open) return;
    if (main) main.inert = true;
    lenis?.stop();
    const root = document.documentElement;
    const overflow = root.style.overflow;
    root.style.overflow = "hidden";
    const focusFirst = window.setTimeout(() => panelRef.current?.querySelector<HTMLElement>("a")?.focus(), 350);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      if (main) main.inert = false;
      root.style.overflow = overflow;
      lenis?.start();
      window.clearTimeout(focusFirst);
      window.removeEventListener("keydown", onKey);
    };
  }, [open, lenis]);

  const follow = (href: string) => (e: React.MouseEvent) => {
    if (!href.startsWith("#")) {
      setOpen(false);
      return;
    }
    const target = document.querySelector(href);
    if (!target) return;
    e.preventDefault();
    setOpen(false);
    // Let the cleanup above thaw the page before scrolling it.
    requestAnimationFrame(() => {
      if (lenis) lenis.scrollTo(target as HTMLElement, { duration: 1.4 });
      else target.scrollIntoView({ behavior: "smooth" });
    });
  };

  const barState = [
    "sn_bar",
    waiting && "is-waiting",
    hidden && !open && "is-hidden",
    solid && !open && "is-solid",
    open && "is-open",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <>
      <header className={barState}>
        <a href="#hero" onClick={follow("#hero")} className="sn_logo font-hero-name" aria-label="Rishav Roy, back to the top">
          Rishav Roy
        </a>
        <div className="sn_right">
          <a href="/atelier" className="sn_pill">
            Atelier
          </a>
          <button
            ref={buttonRef}
            type="button"
            className="sn_menu"
            aria-expanded={open}
            aria-controls="site-menu"
            onClick={() => setOpen((o) => !o)}
          >
            <span className="sn_menu-label">{open ? "Close" : "Menu"}</span>
            <span className="sn_icon" aria-hidden="true">
              <i />
              <i />
            </span>
          </button>
        </div>
      </header>

      <div className={`sn_scrim${open ? " is-on" : ""}`} onClick={() => setOpen(false)} aria-hidden="true" />

      <div
        id="site-menu"
        ref={panelRef}
        className={`sn_panel${open ? " is-open" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-label="Site menu"
        inert={!open}
      >
        <nav className="sn_cols" aria-label="Site">
          {COLUMNS.map((col, i) => (
            <div key={col.title} className="sn_col" style={{ "--i": i } as React.CSSProperties}>
              <p className="sn_head font-display">{col.title}</p>
              <ul>
                {col.items.map((item, j) => (
                  <li key={item.label} style={{ "--j": j } as React.CSSProperties}>
                    <a
                      href={item.href}
                      onClick={follow(item.href)}
                      {...(item.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
        <div className="sn_foot">
          <p>{PROFILE.location}</p>
          <a href={`mailto:${PROFILE.email}`}>{PROFILE.email}</a>
        </div>
      </div>
    </>
  );
}
