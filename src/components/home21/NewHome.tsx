"use client";

import { useEffect, useRef, useState } from "react";
import { Theme } from "@astryxdesign/core/theme";
import { Link } from "@astryxdesign/core/Link";
import { neutralTheme } from "@astryxdesign/theme-neutral/built";
import "@astryxdesign/core/astryx.css";
import "@astryxdesign/theme-neutral/theme.css";
import { FEATURED_SITE, LIOS_SITES, ARCAVEN_SITE, OWN_DOMAIN_SITES, type StudioSite } from "@/lib/studio";
import { PROFILE, experience } from "@/lib/profile";
import "./tokens.css";
import s from "./home.module.css";

const PHEONIX: StudioSite = {
  key: "pheonix",
  title: "Pheonix",
  kind: "Music site for AJ Shield",
  description: "A cassette player you can press play on, for the Assamese rapper AJ Shield.",
  href: "https://pheonix-ashy.vercel.app",
};

const SITES: StudioSite[] = [FEATURED_SITE, ...LIOS_SITES, ARCAVEN_SITE, ...OWN_DOMAIN_SITES, PHEONIX];
const shot = (site: StudioSite) => `/assets/projects/shots/desktop/${site.shot ?? site.key}.webp`;
const host = (href: string) => href.replace(/^https?:\/\//, "").replace(/\/$/, "");
const WHATSAPP = `https://wa.me/${PROFILE.phoneHref.replace(/\D/g, "")}?text=${encodeURIComponent("Hi Rishav, I saw your site.")}`;

/** Slow drift for screenshots as they pass through the screen. */
function useDrift() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const els = Array.from(document.querySelectorAll<HTMLElement>("[data-drift]"));
    let raf = 0;
    const tick = () => {
      const vh = window.innerHeight;
      for (const el of els) {
        const r = el.getBoundingClientRect();
        if (r.bottom < 0 || r.top > vh) continue;
        const p = (r.top + r.height / 2 - vh / 2) / vh; // -1..1 across the screen
        el.style.transform = `translate3d(0, ${(p * -28).toFixed(1)}px, 0) scale(1.06)`;
      }
      raf = 0;
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(tick); };
    tick();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => { window.removeEventListener("scroll", onScroll); window.removeEventListener("resize", onScroll); cancelAnimationFrame(raf); };
  }, []);
}

/** Sections rise in once as they enter. Content stays visible without scripts. */
function useReveal(root: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    el.dataset.js = "1";
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    el.dataset.jsRise = "1";
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add(s.shown); io.unobserve(e.target); } }),
      { rootMargin: "0px 0px -12% 0px" },
    );
    el.querySelectorAll(`.${s.rise}`).forEach((n) => io.observe(n));
    return () => io.disconnect();
  }, [root]);
}

export default function NewHome() {
  const [active, setActive] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  useDrift();
  useReveal(root);
  const hero = SITES.slice(0, 7);

  return (
    <Theme theme={neutralTheme}>
      <div className={s.page} ref={root}>
        <header className={s.nav}>
          <a className={s.wordmark} href="/">Rishav Roy</a>
          <nav aria-label="Main" className={s.navLinks}>
            <a href="#work">Work</a>
            <a href="#about">About</a>
            <a href="/atelier">Atelier</a>
          </nav>
          <a className={s.btnPrimary} href={WHATSAPP} target="_blank" rel="noreferrer">Message me</a>
        </header>

        <main>
          <section className={s.hero}>
            <div className={s.heroText}>
              <h1 className={s.display}>I build the tools that end manual work.</h1>
              <p className={s.lede}>Websites and automation for owners in Jorhat, Assam, and wherever you are.</p>
              <div className={s.actions}>
                <a className={s.btnPrimary} href={WHATSAPP} target="_blank" rel="noreferrer">Message me on WhatsApp</a>
                <a className={s.btn} href="#work">See the work</a>
              </div>
            </div>

            <div className={s.index}>
              <figure className={s.preview} aria-hidden="true">
                {hero.map((site, i) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img key={site.key} src={shot(site)} alt="" className={i === active ? s.on : undefined} loading="eager" />
                ))}
              </figure>
              <ul className={s.ruled}>
                {hero.map((site, i) => (
                  <li key={site.key} onMouseEnter={() => setActive(i)} onFocus={() => setActive(i)} className={i === active ? s.rowOn : undefined}>
                    <span className={s.rowName}>{site.title}</span>
                    <span className={s.rowKind}>{site.kind}</span>
                    <Link href={site.href} isExternalLink isStandalone size="sm">Visit site</Link>
                  </li>
                ))}
              </ul>
              <p className={s.caption}>Sites I built that are online today.</p>
            </div>
          </section>

          <section id="work" className={s.section}>
            <h2 className={`${s.head} ${s.rise}`}>The work</h2>
            <div className={s.grid}>
              {SITES.map((site, i) => (
                <article key={site.key} className={`${i === 0 || (i === SITES.length - 1 && SITES.length % 2 === 0) ? s.cardWide : s.card} ${s.rise}`}>
                  <a href={site.href} target="_blank" rel="noreferrer" className={s.shotFrame} tabIndex={-1} aria-hidden="true">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={shot(site)} alt="" loading="lazy" data-drift />
                  </a>
                  <div className={s.cardBody}>
                    <h3 className={s.cardTitle}>{site.title}</h3>
                    <p className={s.cardKind}>{site.kind}</p>
                    {i === 0 && <p className={s.cardText}>{site.description}</p>}
                    <Link href={site.href} isExternalLink isStandalone size="sm">Visit {host(site.href)}</Link>
                  </div>
                </article>
              ))}
            </div>
          </section>

          <section id="about" className={`${s.section} ${s.band}`}>
            <div className={s.about}>
              <div className={s.rise}>
                <h2 className={s.head}>Six years of operations first</h2>
                <p className={s.body}>
                  I ran budgets, hiring and procurement before I wrote software. So I build what owners can run
                  themselves: their own data, their own prices, their own pages.
                </p>
              </div>
              <ol className={`${s.ruled} ${s.timeline} ${s.rise}`}>
                {experience.map((job) => (
                  <li key={job.company}>
                    <span className={s.rowName}>{job.role}</span>
                    <span className={s.rowKind}>{job.company}</span>
                    <span className={s.mono}>{job.period.replace(/Jan |Jul /g, "")}</span>
                  </li>
                ))}
              </ol>
            </div>
          </section>

          <section className={`${s.section} ${s.contact}`}>
            <div className={s.rise}>
              <h2 className={s.displaySm}>Tell me what eats your week.</h2>
              <p className={s.lede}>I reply on WhatsApp, usually the same day.</p>
              <div className={s.actions}>
                <a className={s.btnInverse} href={WHATSAPP} target="_blank" rel="noreferrer">Message me on WhatsApp</a>
                <a className={s.btnGhost} href={`mailto:${PROFILE.email}`}>Email instead</a>
              </div>
            </div>
          </section>
        </main>

        <footer className={s.footer}>
          <p><strong>Rishav Roy</strong> builds websites and automation from Jorhat, Assam.</p>
          <ul className={s.footLinks}>
            {PROFILE.socials.map((x) => (
              <li key={x.label}><a href={x.url} target="_blank" rel="noreferrer">{x.label}</a></li>
            ))}
            <li><a href={PROFILE.resume}>Résumé</a></li>
          </ul>
          <p className={s.verse}>I can do all things through Christ who strengthens me.</p>
        </footer>
      </div>
    </Theme>
  );
}
