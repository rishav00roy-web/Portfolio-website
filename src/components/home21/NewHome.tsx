"use client";

import { useEffect, useRef } from "react";
import { Theme } from "@astryxdesign/core/theme";
import { Link } from "@astryxdesign/core/Link";
import { Button } from "@astryxdesign/core/Button";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { Card } from "@astryxdesign/core/Card";
import { Item } from "@astryxdesign/core/Item";
import { Divider } from "@astryxdesign/core/Divider";
import { TopNav } from "@astryxdesign/core/TopNav";
import { VStack, HStack } from "@astryxdesign/core/Stack";
import { neutralTheme } from "@astryxdesign/theme-neutral/built";
import "@astryxdesign/core/astryx.css";
import "@astryxdesign/theme-neutral/theme.css";
import { FEATURED_SITE, LIOS_SITES, ARCAVEN_SITE, OWN_DOMAIN_SITES, type StudioSite } from "@/lib/studio";
import { PROFILE, experience } from "@/lib/profile";
import "./tokens.css";
import s from "./home.module.css";
import WorkReveal from "./WorkReveal";
import ContactForm from "./ContactForm";
import { AspectRatio } from "@astryxdesign/core/AspectRatio";

const PHEONIX: StudioSite = {
  key: "pheonix",
  title: "Pheonix",
  kind: "Music site for AJ Shield",
  description: "A cassette player you can press play on, for the Assamese rapper AJ Shield.",
  href: "https://pheonix-ashy.vercel.app",
};

const SITES: StudioSite[] = [FEATURED_SITE, ...LIOS_SITES, ARCAVEN_SITE, ...OWN_DOMAIN_SITES, PHEONIX];
const COLLAGE = [SITES[0], SITES[2], SITES[9], SITES[1], SITES[3], SITES[11]];
const shot = (site: StudioSite) => `/assets/projects/shots/desktop/${site.shot ?? site.key}.webp`;
const PHONE = PROFILE.phoneHref.replace(/\D/g, "");
const WHATSAPP = `https://wa.me/${PHONE}?text=${encodeURIComponent("Hi Rishav, I saw your site.")}`;

/** Collage columns drift at their own speeds as the page scrolls. */
function useDrift() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const els = Array.from(document.querySelectorAll<HTMLElement>("[data-drift]"));
    let raf = 0;
    const tick = () => {
      const y = window.scrollY;
      for (const el of els) el.style.transform = `translate3d(0, ${(y * Number(el.dataset.drift) / 300).toFixed(1)}px, 0)`;
      raf = 0;
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(tick); };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => { window.removeEventListener("scroll", onScroll); cancelAnimationFrame(raf); };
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
  const root = useRef<HTMLDivElement>(null);
  useReveal(root);
  useDrift();

  return (
    <Theme theme={neutralTheme} mode="light">
      <div className={s.page} ref={root}>
        <div className={s.navWrap}>
          <TopNav
            label="Main"
            heading={<Link href="/" color="primary" weight="bold" size="lg">Rishav Roy</Link>}
            endContent={
              <HStack gap={2} align="center">
                <span className={s.navLinks}>
                  <Button variant="ghost" label="Work" href="#work" />
                  <Button variant="ghost" label="About" href="#about" />
                  <Button variant="ghost" label="Atelier" href="/atelier" />
                </span>
                <Button variant="primary" label="Message me" href={WHATSAPP} target="_blank" />
              </HStack>
            }
          />
        </div>

        <main>
          <section className={s.hero}>
            <VStack gap={6} className={s.heroText}>
              <Heading level={1} type="display-1" weight="bold" textWrap="balance">I build the tools that end manual work.</Heading>
              <Text type="large" as="p" color="secondary" textWrap="pretty">
                Websites and automation for owners in Jorhat, Assam, and wherever you are.
              </Text>
              <HStack gap={3} wrap="wrap">
                <Button variant="primary" size="lg" label="Message me on WhatsApp" href={WHATSAPP} target="_blank" />
                <Button variant="secondary" size="lg" label="See the work" href="#work" />
              </HStack>
            </VStack>

            {/* Astryx "Side Gallery" template: copy column against a clustered collage. */}
            <div className={s.collage} aria-hidden="true">
              {[COLLAGE.slice(0, 3), COLLAGE.slice(3, 6)].map((col, c) => (
                <VStack gap={3} key={c} className={c ? s.colLow : undefined}>
                  <div data-drift={c ? "-40" : "20"} className={s.driftCol}>
                    <VStack gap={3}>
                      {col.map((site) => (
                        <AspectRatio key={site.key} ratio={16 / 10} className={s.tile}>
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={shot(site)} alt="" />
                        </AspectRatio>
                      ))}
                    </VStack>
                  </div>
                </VStack>
              ))}
            </div>
          </section>

          <section id="work" className={s.section}>
            <VStack gap={8}>
              <div className={s.rise}>
                <Heading level={2} type="display-3" weight="bold" textWrap="balance">Sites I built that are online today</Heading>
              </div>
              <div className={s.rise}><WorkReveal sites={SITES} shot={shot} /></div>
            </VStack>
          </section>

          <section id="about" className={s.band}>
            <div className={s.about}>
              <VStack gap={4} className={s.rise}>
                <Heading level={2} type="display-3" weight="bold" textWrap="balance">Six years of operations first</Heading>
                <Text type="large" as="p" color="secondary" textWrap="pretty">
                  I ran budgets, hiring and procurement before I wrote software. So I build what owners can run
                  themselves: their own data, their own prices, their own pages.
                </Text>
                <HStack gap={3}>
                  <Button variant="secondary" label="Download my résumé" href={PROFILE.resume} target="_blank" />
                </HStack>
              </VStack>
              <VStack gap={0} as="ol" className={`${s.list} ${s.rise}`}>
                <Divider variant="strong" />
                {experience.map((job) => (
                  <li key={job.company}>
                    <Item
                      density="spacious"
                      label={<Text weight="semibold">{job.role}</Text>}
                      description={job.company}
                      endContent={<Text type="supporting" color="secondary" hasTabularNumbers>{job.period.replace(/Jan |Jul /g, "")}</Text>}
                    />
                    <Divider />
                  </li>
                ))}
              </VStack>
            </div>
          </section>

          <section id="contact">
            <div className={s.about}>
              <VStack gap={4} className={s.rise}>
                <Heading level={2} type="display-2" weight="bold" textWrap="balance">Tell me what eats your week.</Heading>
                <Text type="large" as="p" color="secondary" textWrap="pretty">
                  Answer three quick things and WhatsApp opens with them filled in. I usually reply the same day.
                </Text>
                <HStack gap={3}>
                  <Button variant="ghost" label="Email instead" href={`mailto:${PROFILE.email}`} />
                </HStack>
              </VStack>
              <Card padding={6} className={s.rise}>
                <ContactForm phone={PHONE} />
              </Card>
            </div>
          </section>
        </main>

        <footer className={s.footer}>
          <VStack gap={3}>
            <Text as="p"><Text weight="semibold">Rishav Roy</Text> builds websites and automation from Jorhat, Assam.</Text>
            <Text as="p" type="supporting" color="secondary">I can do all things through Christ who strengthens me.</Text>
          </VStack>
          <HStack gap={5} wrap="wrap" as="ul" className={s.footLinks}>
            {PROFILE.socials.map((x) => (
              <li key={x.label}><Link href={x.url} isExternalLink isStandalone>{x.label}</Link></li>
            ))}
          </HStack>
        </footer>
      </div>
    </Theme>
  );
}
